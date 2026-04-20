import { Router, type IRouter } from "express";
import healthRouter from "./health";
import projectsRouter from "./projects";
import aiRouter from "./ai";
import templatesRouter from "./templates";
import deploymentsRouter from "./deployments";
import activityRouter from "./activity";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/projects", projectsRouter);
router.use("/ai", aiRouter);
router.use("/templates", templatesRouter);
router.use("/deployments", deploymentsRouter);
router.use("/activity", activityRouter);

export default router;
