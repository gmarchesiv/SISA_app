import { Router, type IRouter } from "express";
import { getSisaPrincipal } from "../middlewares/authorization";

const router: IRouter = Router();

router.get("/me", (_req, res): void => {
  const principal = getSisaPrincipal(res);
  if (!principal) {
    res.status(401).json({ error: "Debe iniciar sesión para continuar." });
    return;
  }

  res.json(principal);
});

export default router;
