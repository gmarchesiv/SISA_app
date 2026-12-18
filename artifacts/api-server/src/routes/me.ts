import { Router, type IRouter } from "express";

const router: IRouter = Router();

router.get("/me", (_req, res): void => {
  const userId = res.locals.clerkUserId as string | undefined;
  if (!userId) {
    res.status(401).json({ error: "Debe iniciar sesión para continuar." });
    return;
  }

  res.json({ userId });
});

export default router;
