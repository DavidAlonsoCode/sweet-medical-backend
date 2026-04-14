import express from 'express';

import MedicoController from '../controllers/medico.controller.js';
const medicoController = MedicoController.instance();

const router = express.Router();


router.route('/medicos')
    .get((req, res, next) => medicoController.getMedicos(req, res, next));
/*
router.route('/medicos')
    .get((req, res, next) => medicoController.getMedicos(req, res, next))
    .post((req, res, next) => medicoController.createMedico(req, res, next));

router.route('/medicos/:code')
    .get((req, res, next) => medicoController.getMedicoByCode(req, res, next))
    .put((req, res, next) => medicoController.updateMedicoByCode(req, res, next))
    .delete((req, res, next) => medicoController.deleteMedicoByCode(req, res, next));
    
*/

export default router;
