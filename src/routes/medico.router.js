import express from 'express';

import MedicoController from '../controllers/medico.controller.js';
import TurnoController from '../controllers/turno.controller.js';

const medicoController = MedicoController.instance();
const turnoController = TurnoController.instance();

// express.Router() crea un paquete de rutas independiente (para no hacerlas todas en app.js)
const router = express.Router();

// FALTA SUMAR ZOD PARA VALIDAR JSON ANTES DE MANDARLO A CONTROLLER
router.route('/')
    .get((req, res, next) => medicoController.getMedicos(req, res, next))
    .post((req, res, next) => medicoController.createMedico(req, res, next));

router.route('/:matricula')
    .get((req, res, next) => medicoController.getMedicoByMatricula(req, res, next))
    .put((req, res, next) => medicoController.updateMedicoByMatricula(req, res, next))
    .delete((req, res, next) => medicoController.deleteMedicoByMatricula(req, res, next));

/* 
no pertenece en medicos, tambien necesitamos ver turnos por paciente y vamos a estar repitiendo: medico/turnos , paciente/turnos, etc.
tiene que estar en turnos como un query param ver por paciente, medico, etc.
router.route('/:matriculaMedico/turnos') // Cambiado a /medicos/:matriculaMedico/turnos para que sea mas RESTful
    .get((req, res, next) => turnoController.getTurnosByMedicoMatricula(req, res, next));
    */

export default router;
