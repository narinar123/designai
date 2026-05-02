import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { deploymentsTable, projectsTable, activityTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { requireAuth } from "../../middlewares/requireAuth";
import { logger } from "../../lib/logger";

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const projectId = req.query["projectId"] ? parseInt(req.query["projectId"] as string) : undefined;

    if (projectId) {
      const [project] = await db
        .select()
        .from(projectsTable)
        .where(and(eq(projectsTable.id, projectId), eq(projectsTable.userId, userId!)));
      if (!project) {
        res.status(404).json({ error: "Project not found" });
        return;
      }
      const deployments = await db
        .select()
        .from(deploymentsTable)
        .where(eq(deploymentsTable.projectId, projectId))
        .orderBy(desc(deploymentsTable.createdAt));
      res.json(deployments);
      return;
    }

    const userProjects = await db
      .select({ id: projectsTable.id })
      .from(projectsTable)
      .where(eq(projectsTable.userId, userId!));
    const projectIds = userProjects.map((p) => p.id);

    if (projectIds.length === 0) {
      res.json([]);
      return;
    }

    const deployments = await db
      .select()
      .from(deploymentsTable)
      .orderBy(desc(deploymentsTable.createdAt));
    res.json(deployments.filter((d) => projectIds.includes(d.projectId)));
  } catch (err) {
    req.log.error({ err }, "Failed to list deployments");
    res.status(500).json({ error: "Failed to list deployments" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const { projectId } = req.body as { projectId?: number };

    if (!projectId || isNaN(projectId)) {
      res.status(400).json({ error: "projectId is required" });
      return;
    }

    const [project] = await db
      .select()
      .from(projectsTable)
      .where(and(eq(projectsTable.id, projectId), eq(projectsTable.userId, userId!)));

    if (!project) {
      res.status(404).json({ error: "Project not found" });
      return;
    }

    const slug = Math.random().toString(36).slice(2, 10);
    const [deployment] = await db
      .insert(deploymentsTable)
      .values({
        projectId,
        url: `https://${slug}.designai.app`,
        status: "building",
      })
      .returning();

    setTimeout(async () => {
      try {
        await db
          .update(deploymentsTable)
          .set({ status: "live", updatedAt: new Date() })
          .where(eq(deploymentsTable.id, deployment.id));
        await db
          .update(projectsTable)
          .set({ status: "deployed", updatedAt: new Date() })
          .where(eq(projectsTable.id, projectId));
      } catch (updateErr) {
        logger.error({ err: updateErr }, "Failed to finalize deployment status");
      }
    }, 3000);

    await db.insert(activityTable).values({
      userId,
      type: "project_deployed",
      projectId: project.id,
      projectName: project.name,
      description: `Deployed "${project.name}" to ${deployment.url}`,
    });

    res.status(201).json(deployment);
  } catch (err) {
    req.log.error({ err }, "Failed to create deployment");
    res.status(400).json({ error: "Failed to create deployment" });
  }
});

export default router;
