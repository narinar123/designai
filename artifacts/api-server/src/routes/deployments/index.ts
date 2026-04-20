import { Router } from "express";
import { db } from "@workspace/db";
import { deploymentsTable, projectsTable, activityTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { ListDeploymentsQueryParams, CreateDeploymentBody } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const parsed = ListDeploymentsQueryParams.safeParse(req.query);
    const deployments = parsed.success && parsed.data.projectId
      ? await db.select().from(deploymentsTable).where(eq(deploymentsTable.projectId, parsed.data.projectId))
      : await db.select().from(deploymentsTable);
    res.json(deployments);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to list deployments" });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = CreateDeploymentBody.parse(req.body);
    const slug = Math.random().toString(36).slice(2, 8);
    const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, body.projectId));
    if (!project) return res.status(404).json({ error: "Project not found" });

    const [deployment] = await db.insert(deploymentsTable).values({
      projectId: body.projectId,
      url: `https://${slug}.designai.app`,
      status: "building",
    }).returning();

    // Simulate deployment
    setTimeout(async () => {
      await db.update(deploymentsTable)
        .set({ status: "live", updatedAt: new Date() })
        .where(eq(deploymentsTable.id, deployment.id));
      await db.update(projectsTable)
        .set({ status: "deployed", updatedAt: new Date() })
        .where(eq(projectsTable.id, body.projectId));
    }, 3000);

    await db.insert(activityTable).values({
      userId: project.userId,
      type: "project_deployed",
      projectId: project.id,
      projectName: project.name,
      description: `Deployed "${project.name}" to ${deployment.url}`,
    });

    res.status(201).json(deployment);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Failed to create deployment" });
  }
});

export default router;
