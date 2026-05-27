import { Router, type IRouter } from "express";
import healthRouter from "./health";
import leadsRouter from "./leads";
import statsRouter from "./stats";
import openaiRouter from "./openai";
import campaignsRouter from "./campaigns";
import followUpsRouter from "./follow_ups";
import appointmentsRouter from "./appointments";
import settingsRouter from "./settings_route";
import activityLogRouter from "./activity_log";
import aiRouter from "./ai";

const router: IRouter = Router();

router.use(healthRouter);
router.use(leadsRouter);
router.use(statsRouter);
router.use(openaiRouter);
router.use(campaignsRouter);
router.use(followUpsRouter);
router.use(appointmentsRouter);
router.use(settingsRouter);
router.use(activityLogRouter);
router.use(aiRouter);

export default router;
