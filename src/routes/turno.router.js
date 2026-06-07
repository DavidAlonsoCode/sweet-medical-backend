import express from "express";

import TurnoController from "../controllers/turno.controller.js";
import { validateTurnoSchemaMiddleware } from "../middlewares/turno.schema.validator.middleware.js";
import { turnoSchema, turnoUpdateSchema } from "../validators/turnoSchemas.js";
import { verifyUserToken } from "../middlewares/auth.middleware.js";

const turnoController = TurnoController.instance();

const router = express.Router();

router
  .route("/")
  .post(validateTurnoSchemaMiddleware(turnoSchema), (req, res, next) =>
    turnoController.createTurno(req, res, next),
  )
  .get(verifyUserToken, (req, res, next) => turnoController.getAllTurnos(req, res, next));

router
  .route("/disponibles")
  .get(verifyUserToken, (req, res, next) => turnoController.getTurnosDisponibles(req, res, next));

router
  .route("/:id")
  .get(verifyUserToken, (req, res, next) => turnoController.getTurnoById(req, res, next))
  .delete(verifyUserToken, (req, res, next) => turnoController.cancelTurno(req, res, next))
  // Un solo PATCH RESTful para toda actualización
  .patch(validateTurnoSchemaMiddleware(turnoUpdateSchema), verifyUserToken, (req, res, next) =>
      turnoController.updateTurno(req, res, next)
  );

//router
//  .route("/:id/realizado")
//  .patch((req, res, next) => turnoController.markTurnoAsRealizado(req, res, next));

export default router;
