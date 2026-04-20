import { Router } from "express";
import { db } from "@workspace/db";
import { activityTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { ListActivityQueryParams } from "@workspace/api-zod";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const parsed = ListActivityQueryParams.safeParse(req.query);
    const { userId, limit = 20 } = parsed.success ? parsed.data : { userId: undefined, limit: 20 };

    const activity = userId
      ? await db.select().from(activityTable)
          .where(eq(activityTable.userId, userId))
          .orderBy(desc(activityTable.createdAt))
          .limit(limit)
      : await db.select().from(activityTable)
          .orderBy(desc(activityTable.createdAt))
          .limit(limit);

    res.json(activity);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to list activity" });
  }
});

export default router;
