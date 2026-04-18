import express from 'express';

import TurnoController from '../controllers/turno.controller.js';
const turnoController = TurnoController.instance();

const router = express.Router();

router.route('/turnos')
    .post((req, res, next) => turnoController.createTurno(req, res, next));

router.route('/turnos/:id')
    .delete((req, res, next) => turnoController.cancelTurno(req, res, next));

router.route('/medicos/:matriculaMedico/turnos') // Cambiado a /medicos/:matriculaMedico/turnos para que sea mas RESTful
    .get((req, res, next) => turnoController.getTurnosByMedicoMatricula(req, res, next));

export default router;
