import { Router } from "express";
import { db } from "@workspace/db";
import { projectsTable, activityTable, exportsTable, deploymentsTable } from "@workspace/db";
import { eq, and, count, desc } from "drizzle-orm";
import {
  ListProjectsQueryParams,
  CreateProjectBody,
  GetProjectParams,
  UpdateProjectParams,
  UpdateProjectBody,
  DeleteProjectParams,
  GetDashboardStatsQueryParams,
} from "@workspace/api-zod";

const router = Router();

// List projects
router.get("/", async (req, res) => {
  try {
    const parsed = ListProjectsQueryParams.safeParse(req.query);
    const userId = parsed.success ? parsed.data.userId : undefined;
    const projects = userId
      ? await db.select().from(projectsTable).where(eq(projectsTable.userId, userId)).orderBy(desc(projectsTable.updatedAt))
      : await db.select().from(projectsTable).orderBy(desc(projectsTable.updatedAt));
    res.json(projects);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to list projects" });
  }
});

// Create project
router.post("/", async (req, res) => {
  try {
    const body = CreateProjectBody.parse(req.body);
    const [project] = await db.insert(projectsTable).values({
      userId: body.userId,
      name: body.name,
      description: body.description,
      figmaUrl: body.figmaUrl,
      framework: body.framework,
      status: "draft",
    }).returning();
    await db.insert(activityTable).values({
      userId: body.userId,
      type: "project_created",
      projectId: project.id,
      projectName: project.name,
      description: `Created project "${project.name}"`,
    });
    res.status(201).json(project);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Failed to create project" });
  }
});

// Get project
router.get("/:id", async (req, res) => {
  try {
    const { id } = GetProjectParams.parse({ id: parseInt(req.params.id) });
    const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to get project" });
  }
});

// Update project
router.put("/:id", async (req, res) => {
  try {
    const { id } = UpdateProjectParams.parse({ id: parseInt(req.params.id) });
    const body = UpdateProjectBody.parse(req.body);
    const [project] = await db.update(projectsTable)
      .set({ ...body, updatedAt: new Date() })
      .where(eq(projectsTable.id, id))
      .returning();
    if (!project) return res.status(404).json({ error: "Project not found" });
    res.json(project);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Failed to update project" });
  }
});

// Delete project
router.delete("/:id", async (req, res) => {
  try {
    const { id } = DeleteProjectParams.parse({ id: parseInt(req.params.id) });
    await db.delete(projectsTable).where(eq(projectsTable.id, id));
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to delete project" });
  }
});

// List exports for a project
router.get("/:id/exports", async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);
    const exports = await db.select().from(exportsTable).where(eq(exportsTable.projectId, projectId)).orderBy(desc(exportsTable.createdAt));
    res.json(exports);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to list exports" });
  }
});

// Create export for a project
router.post("/:id/exports", async (req, res) => {
  try {
    const projectId = parseInt(req.params.id);
    const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, projectId));
    if (!project) return res.status(404).json({ error: "Project not found" });

    const { framework, prompt } = req.body;
    const code = `// Auto-generated ${framework} component for ${project.name}\nimport React from 'react';\n\nexport default function ${project.name.replace(/[^a-zA-Z0-9]/g, '')}() {\n  return (\n    <div className="container">\n      <h1>${project.name}</h1>\n    </div>\n  );\n}`;

    const [exported] = await db.insert(exportsTable).values({
      projectId,
      framework: framework || project.framework,
      code,
      prompt,
    }).returning();

    await db.update(projectsTable).set({ lastExportedAt: new Date(), updatedAt: new Date() }).where(eq(projectsTable.id, projectId));
    await db.insert(activityTable).values({
      userId: project.userId,
      type: "export_generated",
      projectId: project.id,
      projectName: project.name,
      description: `Exported "${project.name}" as ${framework || project.framework}`,
    });

    res.status(201).json(exported);
  } catch (err) {
    req.log.error(err);
    res.status(400).json({ error: "Failed to create export" });
  }
});

// Dashboard stats
router.get("/dashboard/stats", async (req, res) => {
  try {
    const parsed = GetDashboardStatsQueryParams.safeParse(req.query);
    const userId = parsed.success ? parsed.data.userId : undefined;

    const projectsQuery = userId
      ? db.select().from(projectsTable).where(eq(projectsTable.userId, userId))
      : db.select().from(projectsTable);

    const projects = await projectsQuery;
    const allExports = await db.select().from(exportsTable);
    const allDeployments = await db.select().from(deploymentsTable);

    const projectsByFramework: Record<string, number> = {};
    for (const p of projects) {
      projectsByFramework[p.framework] = (projectsByFramework[p.framework] || 0) + 1;
    }

    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const recentExports = allExports.filter(e => e.createdAt >= weekAgo).length;

    res.json({
      totalProjects: projects.length,
      totalExports: allExports.length,
      totalDeployments: allDeployments.length,
      projectsByFramework,
      recentExports,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to get stats" });
  }
});

export default router;
