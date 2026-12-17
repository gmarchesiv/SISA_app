import { Router, type IRouter } from "express";
import casosRouter from "./casos";
import acompanaAnemiaRouter from "./acompanaAnemia";
import healthRouter from "./health";
import clientesRouter from "./clientes";
import ubigeoRouter from "./ubigeo";

const router: IRouter = Router();

router.use(healthRouter);
router.use(casosRouter);
router.use(acompanaAnemiaRouter);
router.use(clientesRouter);
router.use(ubigeoRouter);

export default router;
