import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { projectsTable, activityTable, exportsTable, deploymentsTable } from "@workspace/db";
import { eq, and, desc, inArray } from "drizzle-orm";
import {
  CreateProjectBody,
  UpdateProjectBody,
} from "@workspace/api-zod";
import { requireAuth } from "../../middlewares/requireAuth";
const router = Router();

router.use(requireAuth);

router.get("/dashboard/stats", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    const projects = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.userId, userId));

    const projectIds = projects.map((p) => p.id);

    const [userExports, userDeployments] = await Promise.all([
      projectIds.length > 0
        ? db.select().from(exportsTable).where(inArray(exportsTable.projectId, projectIds))
        : Promise.resolve([]),
      projectIds.length > 0
        ? db.select().from(deploymentsTable).where(inArray(deploymentsTable.projectId, projectIds))
        : Promise.resolve([]),
    ]);

    const projectsByFramework: Record<string, number> = {};
    for (const p of projects) {
      projectsByFramework[p.framework] = (projectsByFramework[p.framework] ?? 0) + 1;
    }

    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentExports = userExports.filter((e) => e.createdAt >= weekAgo).length;

    res.json({
      totalProjects: projects.length,
      totalExports: userExports.length,
      totalDeployments: userDeployments.length,
      projectsByFramework,
      recentExports,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard stats");
    res.status(500).json({ error: "Failed to get stats" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const projects = await db
      .select()
      .from(projectsTable)
      .where(eq(projectsTable.userId, userId))
      .orderBy(desc(projectsTable.updatedAt));
    res.json(projects);
  } catch (err) {
    req.log.error({ err }, "Failed to list projects");
    res.status(500).json({ error: "Failed to list projects" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const body = CreateProjectBody.parse(req.body);
    const [project] = await db
      .insert(projectsTable)
      .values({
        userId,
        name: body.name,
        description: body.description,
        figmaUrl: body.figmaUrl,
        framework: body.framework,
        status: "draft",
      })
      .returning();
    await db.insert(activityTable).values({
      userId,
      type: "project_created",
      projectId: project.id,
      projectName: project.name,
      description: `Created project "${project.name}"`,
    });
    res.status(201).json(project);
  } catch (err) {
    const isZodError = typeof err === "object" && err !== null && "issues" in err;
    if (isZodError) {
      req.log.warn({ err }, "Invalid create project body");
      res.status(400).json({ error: "Invalid request body" });
      return;
    }
    req.log.error({ err }, "Failed to create project");
    res.status(400).json({ error: "Failed to create project" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid project ID" });
      return;
    }
    const [project] = await db
      .select()
      .from(projectsTable)
      .where(and(eq(projectsTable.id, id), eq(projectsTable.userId, userId!)));
    if (!project) {
      res.status(404).json({ error: "Project not found" });
      return;
    }
    res.json(project);
  } catch (err) {
    req.log.error({ err }, "Failed to get project");
    res.status(500).json({ error: "Failed to get project" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid project ID" });
      return;
    }
    const body = UpdateProjectBody.parse(req.body);
    const [project] = await db
      .update(projectsTable)
      .set({ ...body, updatedAt: new Date() })
      .where(and(eq(projectsTable.id, id), eq(projectsTable.userId, userId!)))
      .returning();
    if (!project) {
      res.status(404).json({ error: "Project not found" });
      return;
    }
    res.json(project);
  } catch (err) {
    const isZodError = typeof err === "object" && err !== null && "issues" in err;
    if (isZodError) {
      req.log.warn({ err }, "Invalid update project body");
      res.status(400).json({ error: "Invalid request body" });
      return;
    }
    req.log.error({ err }, "Failed to update project");
    res.status(400).json({ error: "Failed to update project" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid project ID" });
      return;
    }
    const [deleted] = await db
      .delete(projectsTable)
      .where(and(eq(projectsTable.id, id), eq(projectsTable.userId, userId!)))
      .returning();
    if (!deleted) {
      res.status(404).json({ error: "Project not found" });
      return;
    }
    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "Failed to delete project");
    res.status(500).json({ error: "Failed to delete project" });
  }
});

router.get("/:id/exports", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const projectId = parseInt(req.params.id);
    if (isNaN(projectId)) {
      res.status(400).json({ error: "Invalid project ID" });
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
    const exports = await db
      .select()
      .from(exportsTable)
      .where(eq(exportsTable.projectId, projectId))
      .orderBy(desc(exportsTable.createdAt));
    res.json(exports);
  } catch (err) {
    req.log.error({ err }, "Failed to list exports");
    res.status(500).json({ error: "Failed to list exports" });
  }
});

router.post("/:id/exports", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const projectId = parseInt(req.params.id);
    if (isNaN(projectId)) {
      res.status(400).json({ error: "Invalid project ID" });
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

    const { framework, prompt, code } = req.body as {
      framework?: string;
      prompt?: string;
      code?: string;
    };

    if (!code) {
      res.status(400).json({ error: "code is required" });
      return;
    }

    const [exported] = await db
      .insert(exportsTable)
      .values({
        projectId,
        framework: framework ?? project.framework,
        code,
        prompt,
      })
      .returning();

    await db
      .update(projectsTable)
      .set({ lastExportedAt: new Date(), updatedAt: new Date() })
      .where(eq(projectsTable.id, projectId));

    await db.insert(activityTable).values({
      userId,
      type: "export_generated",
      projectId: project.id,
      projectName: project.name,
      description: `Exported "${project.name}" as ${framework ?? project.framework}`,
    });

    res.status(201).json(exported);
  } catch (err) {
    req.log.error({ err }, "Failed to create export");
    res.status(400).json({ error: "Failed to create export" });
  }
});

export default router;
