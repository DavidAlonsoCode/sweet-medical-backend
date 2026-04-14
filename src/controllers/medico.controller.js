import MedicoService from '../services/medico.service.js';

class MedicoController {

    constructor({
        medicoService = MedicoService.instance()
    } = {}) {
        this.medicoService = medicoService;
    }


    createMedico(req, res) {
        return this.medicoService.createMedico(req.body)
            .then(id => res.status(201).json({ id }));
    }


    getMedicos(req, res) {
        return this.medicoService.getMedicos()
            .then(medicos => res.status(200).json(medicos));
    }

    getMedicoByMatricula(req, res) {
        return this.medicoService.getMedicoByMatricula(req.params.matricula)
            .then(medico => res.status(200).json(medico));
    }


    updateMedicoByMatricula(req, res) {
        return this.medicoService.updateMedicoByMatricula(req.params.matricula, req.body)
            .then(medico => res.status(200).json(medico));
    }


    deleteMedicoByMatricula(req, res) {
        return this.medicoService.deleteMedicoByMatricula(req.params.matricula)
            .then(medico => res.status(200).json(medico));
    }


    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default MedicoController;

