import express from "express";

import TurnoController from "../controllers/turno.controller.js";
import { validateTurnoSchemaMiddleware } from "../middlewares/turno.schema.validator.middleware.js";
import { turnoSchema, turnoCambioSchema } from "../validators/turnoSchemas.js";

const turnoController = TurnoController.instance();

const router = express.Router();

router
  .route("/")
  .post(validateTurnoSchemaMiddleware(turnoSchema), (req, res, next) =>
    turnoController.createTurno(req, res, next),
  )
  .get((req, res, next) => turnoController.getAllTurnos(req, res, next));

router
    .route("/disponibles/busqueda")
    .get((req, res, next) => turnoController.getTurnosDisponibles(req, res, next));

router
  .route("/:id")
  .get((req, res, next) => turnoController.getTurnoById(req, res, next))
    .delete((req, res, next) => turnoController.cancelTurno(req, res, next))
    // Agregamos el PATCH para cambiar el horario, protegido por su propio middleware de Zod (el paciente cambia de aca)
    .patch(validateTurnoSchemaMiddleware(turnoCambioSchema), (req, res, next) =>
        turnoController.cambiarHorarioTurno(req, res, next)
    );

router
  .route("/:id/realizado")
  .patch((req, res, next) => turnoController.markTurnoAsRealizado(req, res, next));

export default router;
