import { Router, type IRouter } from "express";
import healthRouter from "./health";
import payRouter from "./pay";
import bahRouter from "./bah";
import userRouter from "./user";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(payRouter);
router.use(bahRouter);
router.use(userRouter);
router.use(dashboardRouter);

export default router;
