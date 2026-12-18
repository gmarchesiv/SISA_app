import { Router, type IRouter } from "express";
import {
  authorizeSisaRequest,
  requireSisaUser,
} from "../middlewares/authorization";
import casosRouter from "./casos";
import acompanaAnemiaRouter from "./acompanaAnemia";
import gestionaAnemiaRouter from "./gestionaAnemia";
import healthRouter from "./health";
import meRouter from "./me";
import clientesRouter from "./clientes";
import unidadesRouter from "./unidades";
import programasRouter from "./programas";
import campanasRouter from "./campanas";
import establecimientosRouter from "./establecimientos";
import ubigeoRouter from "./ubigeo";
import responsablesRouter from "./responsables";
import rolesRouter from "./roles";
import apoderadosRouter from "./apoderados";
import participantesRouter from "./participantes";

const router: IRouter = Router();

router.use(healthRouter);
router.use(requireSisaUser, authorizeSisaRequest);

router.use(meRouter);
router.use(casosRouter);
router.use(acompanaAnemiaRouter);
router.use(gestionaAnemiaRouter);
router.use(clientesRouter);
router.use(unidadesRouter);
router.use(programasRouter);
router.use(campanasRouter);
router.use(establecimientosRouter);
router.use(ubigeoRouter);
router.use(responsablesRouter);
router.use(rolesRouter);
router.use(apoderadosRouter);
router.use(participantesRouter);

export default router;
