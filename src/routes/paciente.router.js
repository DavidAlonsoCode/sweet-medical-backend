import express from "express";
import PacienteController from "../controllers/paciente.controller.js";

const pacienteController = PacienteController.instance();
const router = express.Router();

router
    .route("/")
    .get((req, res, next) => pacienteController.getPacientes(req, res, next))
    .post((req, res, next) => pacienteController.createPaciente(req, res, next));

router
    .route("/:dni")
    .get((req, res, next) => pacienteController.getPacienteByDni(req, res, next))
    .put((req, res, next) => pacienteController.updatePacienteByDni(req, res, next))
    .delete((req, res, next) => pacienteController.deletePacienteByDni(req, res, next));

export default router;