import express from "express";
import PacienteController from "../controllers/paciente.controller.js";
import { validatePacienteSchemaMiddleware } from "../middlewares/paciente.schema.validator.middleware.js";
import { pacienteSchema, pacienteUpdateSchema } from "../validators/pacienteSchemas.js";
import { verifyUserToken } from "../middlewares/auth.middleware.js";

const pacienteController = PacienteController.instance();
const router = express.Router();

router
    .route("/")
    .get(verifyUserToken, (req, res, next) => pacienteController.getPacientes(req, res, next))
    // Le mandamos el schema estricto al crear
    .post(validatePacienteSchemaMiddleware(pacienteSchema), verifyUserToken, (req, res, next) => pacienteController.createPaciente(req, res, next));

router
    .route("/:dni")
    .get(verifyUserToken, (req, res, next) => pacienteController.getPacienteByDni(req, res, next))
    // Le mandamos el schema opcional al actualizar
    .put(validatePacienteSchemaMiddleware(pacienteUpdateSchema), verifyUserToken, (req, res, next) => pacienteController.updatePacienteByDni(req, res, next))
    .delete((req, res, next) => pacienteController.deletePacienteByDni(req, res, next));

export default router;