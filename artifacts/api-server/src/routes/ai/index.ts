import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { db } from "@workspace/db";
import { projectsTable, exportsTable, activityTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GenerateCodeBody } from "@workspace/api-zod";

const router = Router();

router.post("/generate", async (req, res) => {
  try {
    const body = GenerateCodeBody.parse(req.body);
    const { figmaUrl, prompt, framework, projectId } = body;

    const systemPrompt = `You are an expert frontend developer that generates clean, modern ${framework} code from design descriptions or Figma URLs. 
Generate production-quality, responsive code with:
- Modern ${framework === 'react' || framework === 'nextjs' ? 'React/JSX' : framework === 'vue' ? 'Vue 3 SFC' : 'HTML5'} syntax
- Tailwind CSS for styling
- Accessibility best practices
- Clean, readable code structure
Always return ONLY the code, no explanations.`;

    const userPrompt = figmaUrl
      ? `Generate ${framework} code for the design at this Figma URL: ${figmaUrl}${prompt ? `\n\nAdditional requirements: ${prompt}` : ''}`
      : prompt
      ? `Generate ${framework} code for: ${prompt}`
      : `Generate a sample ${framework} landing page component with modern design.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });

    const code = completion.choices[0]?.message?.content ?? "";

    // Extract CSS if present
    let mainCode = code;
    let cssCode: string | null = null;
    const cssMatch = code.match(/```css\n([\s\S]*?)```/);
    if (cssMatch) {
      cssCode = cssMatch[1];
      mainCode = code.replace(/```css\n[\s\S]*?```/, "").trim();
    }
    // Strip markdown code blocks if present
    mainCode = mainCode.replace(/```[a-z]*\n?/g, "").replace(/```$/g, "").trim();

    // Optionally save export if projectId provided
    if (projectId) {
      const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, projectId));
      if (project) {
        await db.insert(exportsTable).values({
          projectId,
          framework,
          code: mainCode,
          cssCode,
          prompt: userPrompt,
        });
        await db.update(projectsTable).set({ lastExportedAt: new Date(), updatedAt: new Date() }).where(eq(projectsTable.id, projectId));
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
    req.log.error(err);
    res.status(500).json({ error: "Failed to generate code" });
  }
});

export default router;
