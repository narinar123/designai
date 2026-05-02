import { Router } from "express";
import { getAuth } from "@clerk/express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { db } from "@workspace/db";
import { projectsTable, exportsTable, activityTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { GenerateCodeBody } from "@workspace/api-zod";
import { requireAuth } from "../../middlewares/requireAuth";
const router = Router();

const MAX_PROMPT_LENGTH = 2000;
const MAX_FIGMA_URL_LENGTH = 500;

router.post("/generate", requireAuth, async (req, res) => {
  try {
    const body = GenerateCodeBody.parse(req.body);
    const { figmaUrl, prompt, framework, projectId } = body;

    const safePrompt = prompt ? prompt.slice(0, MAX_PROMPT_LENGTH) : undefined;
    const safeFigmaUrl = figmaUrl ? figmaUrl.slice(0, MAX_FIGMA_URL_LENGTH) : undefined;

    const systemPrompt = `You are an expert frontend developer that generates clean, modern ${framework} code from design descriptions or Figma URLs.
Generate production-quality, responsive code with:
- Modern ${framework === "react" || framework === "nextjs" ? "React/JSX" : framework === "vue" ? "Vue 3 SFC" : "HTML5"} syntax
- Tailwind CSS for styling
- Accessibility best practices (ARIA labels, semantic HTML)
- Clean, readable code structure
Always return ONLY the code, no explanations, no markdown fences.`;

    const userPrompt = safeFigmaUrl
      ? `Generate ${framework} code for the design at this Figma URL: ${safeFigmaUrl}${safePrompt ? `\n\nAdditional requirements: ${safePrompt}` : ""}`
      : safePrompt
        ? `Generate ${framework} code for: ${safePrompt}`
        : `Generate a sample ${framework} landing page component with a hero section, features grid, and CTA button using a modern dark theme.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const rawCode = completion.choices[0]?.message?.content ?? "";

    let mainCode = rawCode;
    let cssCode: string | null = null;

    const cssMatch = rawCode.match(/```css\n([\s\S]*?)```/);
    if (cssMatch) {
      cssCode = cssMatch[1] ?? null;
      mainCode = rawCode.replace(/```css\n[\s\S]*?```/, "").trim();
    }
    mainCode = mainCode
      .replace(/^```[a-z]*\n?/m, "")
      .replace(/```\s*$/m, "")
      .trim();

    if (projectId) {
      const { userId } = getAuth(req);
      const [project] = await db
        .select()
        .from(projectsTable)
        .where(and(eq(projectsTable.id, projectId), eq(projectsTable.userId, userId!)));

      if (project) {
        await db.insert(exportsTable).values({
          projectId,
          framework,
          code: mainCode,
          cssCode,
          prompt: userPrompt,
        });

        await db
          .update(projectsTable)
          .set({ status: "ready", lastExportedAt: new Date(), updatedAt: new Date() })
          .where(eq(projectsTable.id, projectId));

        await db.insert(activityTable).values({
          userId: project.userId,
          type: "export_generated",
          projectId,
          projectName: project.name,
          description: `AI generated ${framework} code for "${project.name}"`,
        });
      }
    }

    res.json({ code: mainCode, cssCode, framework });
  } catch (err) {
    const isZodError = typeof err === "object" && err !== null && "issues" in err && Array.isArray((err as { issues: unknown }).issues);
    if (isZodError) {
      req.log.warn({ err }, "Invalid AI generate request body");
      res.status(400).json({ error: "Invalid request body" });
      return;
    }
    req.log.error({ err }, "AI code generation failed");
    res.status(500).json({ error: "Failed to generate code. Please try again." });
  }
});

export default router;
