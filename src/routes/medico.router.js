import express from "express";

import MedicoController from "../controllers/medico.controller.js";
import TurnoController from "../controllers/turno.controller.js";

const medicoController = MedicoController.instance();
const turnoController = TurnoController.instance();

const router = express.Router();

// FALTA SUMAR ZOD PARA VALIDAR JSON ANTES DE MANDARLO A CONTROLLER
router
  .route("/")
  .get((req, res, next) => medicoController.getMedicos(req, res, next))
  .post((req, res, next) => medicoController.createMedico(req, res, next));

router
  .route("/:matricula")
  .get((req, res, next) =>
    medicoController.getMedicoByMatricula(req, res, next),
  )
  .put((req, res, next) =>
    medicoController.updateMedicoByMatricula(req, res, next),
  )
  .delete((req, res, next) =>
    medicoController.deleteMedicoByMatricula(req, res, next),
  );

router
  .route("/:matriculaMedico/turnos")
  .get((req, res, next) =>
    turnoController.getTurnosByMedicoMatricula(req, res, next),
  );

export default router;
