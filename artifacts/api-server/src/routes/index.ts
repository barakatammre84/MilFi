import { Router, type IRouter } from "express";
import healthRouter from "./health";
import payRouter from "./pay";
import bahRouter from "./bah";
import userRouter from "./user";
import dashboardRouter from "./dashboard";
import stripeRouter from "./stripe";
import householdRouter from "./household";
import plaidRouter from "./plaid";
import allotmentsRouter from "./allotments";
import dtiRouter from "./dti";
import analyticsRouter from "./analytics";
import lesRouter from "./les";
import verifyRouter from "./verify";
import civicsRouter from "./civics";

const router: IRouter = Router();

router.use(healthRouter);
router.use(payRouter);
router.use(bahRouter);
router.use(userRouter);
router.use(dashboardRouter);
router.use(stripeRouter);
router.use(householdRouter);
router.use(plaidRouter);
router.use(allotmentsRouter);
router.use(dtiRouter);
router.use(analyticsRouter);
router.use(lesRouter);
router.use(verifyRouter);
router.use(civicsRouter);

export default router;
