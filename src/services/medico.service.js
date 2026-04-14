import MedicoRepository from '../repositories/medico.repository.js';
//const { MedicoAlreadyExistsError, MedicoMissingFieldsError, MedicoNotFoundError } = require('../errors/medico.errors');

class MedicoService {

    constructor({
        medicoRepository = MedicoRepository.instance()
    } = {}) {
        this.medicoRepository = medicoRepository;
    }

    getMedicos() {
        return this.medicoRepository.getAllMedicos();
    }
    /*
    getMedicoByCode(code) {
        return this.medicoRepository.getMedicoByCode(code)
            .then(medico => this.validateMedicoExists(code, medico));
    }

    createMedico(payload) {
        if (!payload.name || !payload.mail || !payload.code) {
            return Promise.reject(new MedicoMissingFieldsError(payload));
        }

        return this.medicoRepository.getMedicoByCode(payload.code)
            .then(medico => {
                return medico ?
                    Promise.reject(new MedicoAlreadyExistsError(payload.code)) :
                    this.medicoRepository.createMedico(payload);
            })
            .then(medico => medico.id);
    }

    updateMedicoByCode(code, payload) {
        return this.medicoRepository.updateMedicoByCode(code, payload || {})
            .then(medico => this.validateMedicoExists(code, medico));
    }

    deleteMedicoByCode(code) {
        return this.medicoRepository.deleteMedicoByCode(code)
            .then(medico => this.validateMedicoExists(code, medico));
    }

    validateMedicoExists(code, medico) {
        return !medico ?
            Promise.reject(new MedicoNotFoundError(code)) :
            Promise.resolve(medico);
    }
    */

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default MedicoService;
