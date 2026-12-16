import { Router, type IRouter } from "express";
import casosRouter from "./casos";
import acompanaAnemiaRouter from "./acompanaAnemia";
import healthRouter from "./health";

const router: IRouter = Router();

router.use(healthRouter);
router.use(casosRouter);
router.use(acompanaAnemiaRouter);

export default router;
