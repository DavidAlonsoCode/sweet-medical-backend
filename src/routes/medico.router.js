import express from 'express';

import MedicoController from '../controllers/medico.controller.js';
const medicoController = MedicoController.instance();

// express.Router() crea un paquete de rutas independiente (para no hacerlas todas en app.js)
const router = express.Router();

// FALTA SUMAR ZOD PARA VALIDAR JSON ANTES DE MANDARLO A CONTROLLER

router.route('/medicos')
    .get((req, res, next) => medicoController.getMedicos(req, res, next))
    .post((req, res, next) => medicoController.createMedico(req, res, next));

router.route('/medicos/:matricula')
    .get((req, res, next) => medicoController.getMedicoByMatricula(req, res, next))
    .put((req, res, next) => medicoController.updateMedicoByMatricula(req, res, next))
    .delete((req, res, next) => medicoController.deleteMedicoByMatricula(req, res, next));



export default router;
