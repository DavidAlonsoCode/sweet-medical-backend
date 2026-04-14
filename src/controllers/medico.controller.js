import MedicoService from '../services/medico.service.js';

class MedicoController {

    constructor({
        medicoService = MedicoService.instance()
    } = {}) {
        this.medicoService = medicoService;
    }

    getMedicos(req, res) {
        return this.medicoService.getMedicos()
            .then(medicos => res.status(200).json(medicos));
    }

    /*
        getMedicoByCode(req, res) {
            return this.medicoService.getMedicoByCode(req.params.code)
                .then(medico => res.status(200).json(medico));
        }
    
        createMedico(req, res) {
            return this.medicoService.createMedico(req.body)
                .then(id => res.status(201).json({ id }));
        }
    
        updateMedicoByCode(req, res) {
            return this.medicoService.updateMedicoByCode(req.params.code, req.body)
                .then(medico => res.status(200).json(medico));
        }
    
        deleteMedicoByCode(req, res) {
            return this.medicoService.deleteMedicoByCode(req.params.code)
                .then(medico => res.status(200).json(medico));
        }
    */

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default MedicoController;

