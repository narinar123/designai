import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db } from "@workspace/db";
import { activityTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAuth } from "../../middlewares/requireAuth";

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const { userId } = getAuth(req);
    const rawLimit = req.query["limit"];
    const limit = rawLimit ? Math.min(parseInt(rawLimit as string) || 20, 100) : 20;

    const activity = await db
      .select()
      .from(activityTable)
      .where(eq(activityTable.userId, userId!))
      .orderBy(desc(activityTable.createdAt))
      .limit(limit);

    res.json(activity);
  } catch (err) {
    req.log.error({ err }, "Failed to list activity");
    res.status(500).json({ error: "Failed to list activity" });
  }
});

export default router;
