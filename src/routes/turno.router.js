import express from 'express';
import TurnoController from '../controllers/turno.controller.js';

const turnoController = TurnoController.instance();
const router = express.Router();

router.route('/turnos')
    .get((req, res, next) => turnoController.getTurnos(req, res, next))
    .post((req, res, next) => turnoController.createTurno(req, res, next));

router.route('/turnos/:id')
    .get((req, res, next) => turnoController.getTurnoById(req, res, next))
    //update TODO
    .delete((req, res, next) => turnoController.deleteTurno(req, res, next));

export default router;