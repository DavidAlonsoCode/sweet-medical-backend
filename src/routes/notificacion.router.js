import express from "express";

import NotificacionController from "../controllers/notificacion.controller.js";

const notificacionController = NotificacionController.instance();

const router = express.Router();

router
  .route("/")
  .post((req, res, next) =>
    notificacionController.createNotificacion(req, res, next),
  );

router
  .route("/sin-leer/:usuario")
  .get((req, res, next) =>
    notificacionController.getNotificacionesSinLeer(req, res, next),
  )

router
  .route("/leidas/:usuario")
  .get((req, res, next) =>
    notificacionController.getNotificacionesLeidas(req, res, next),
  );

router
  .route("/:id/leida")
  .patch((req, res, next) =>
    notificacionController.marcarComoLeida(req, res, next),
  );

export default router;
