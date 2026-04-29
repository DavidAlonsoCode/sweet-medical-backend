import express from 'express';

import TurnoController from '../controllers/turno.controller.js';
import { validateTurnoSchemaMiddleware } from "../middlewares/turno.schema.validator.middleware.js";
import { turnoSchema } from "../validators/turnoSchemas.js";

const turnoController = TurnoController.instance(); // Patron singleton

const router = express.Router();

// Antes de mandar el post al controller, se valida el schema
router.route('/')
    .post(validateTurnoSchemaMiddleware(turnoSchema), (req, res, next) => turnoController.createTurno(req, res, next))
    .get((req, res, next) => turnoController.getAllTurnos(req, res, next)); // Nuevo endpoint para listar todos los turnos

router.route('/:id')
    .get((req, res, next) => turnoController.getTurnoById(req, res, next)) // Nuevo endpoint para obtener turno por ID
    .delete((req, res, next) => turnoController.cancelTurno(req, res, next));

export default router;

