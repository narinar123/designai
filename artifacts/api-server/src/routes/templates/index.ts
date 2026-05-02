import { Router } from "express";
import { db } from "@workspace/db";
import { templatesTable } from "@workspace/db";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const templates = await db.select().from(templatesTable);
    res.json(templates);
  } catch (err) {
    req.log.error({ err }, "Failed to list templates");
    res.status(500).json({ error: "Failed to list templates" });
  }
});

export default router;
