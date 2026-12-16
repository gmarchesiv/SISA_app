import { Router, type IRouter } from "express";
import casosRouter from "./casos";
import healthRouter from "./health";

const router: IRouter = Router();

router.use(healthRouter);
router.use(casosRouter);

export default router;
