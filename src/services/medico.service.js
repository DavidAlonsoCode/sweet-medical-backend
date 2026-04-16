import MedicoRepository from '../repositories/medico.repository.js';
import { MedicoAlreadyExistsError, MedicoMissingFieldsError, MedicoNotFoundError } from '../errors/medico.errors.js';

class MedicoService {

    constructor({
        medicoRepository = MedicoRepository.instance()
    } = {}) {
        this.medicoRepository = medicoRepository;
    }


    createMedico(payload) {
        const requiredFields = ['matricula', 'usuario', 'nombre'];
        const isMissingFields = requiredFields.some(field => !payload[field]);

        if (isMissingFields) {
            return Promise.reject(new MedicoMissingFieldsError(payload));
        }

        return this.medicoRepository.getMedicoByMatricula(payload.matricula)
            .then(medico => {
                return medico ?
                    Promise.reject(new MedicoAlreadyExistsError(payload.matricula)) :
                    this.medicoRepository.createMedico(payload);
            })
            .then(medico => medico.id);
    }


    getMedicos() {
        return this.medicoRepository.getAllMedicos(); //aca se ve que getMedicos en realidad es un pasamanos
    }

    getMedicoByMatricula(matricula) {
        return this.medicoRepository.getMedicoByMatricula(matricula)
            .then(medico => this.validateMedicoExists(matricula, medico));
    }


    updateMedicoByMatricula(matricula, payload) {
        return this.medicoRepository.updateMedicoByMatricula(matricula, payload || {})
            .then(medico => this.validateMedicoExists(matricula, medico));
    }


    deleteMedicoByMatricula(matricula) {
        return this.medicoRepository.deleteMedicoByMatricula(matricula)
            .then(medico => this.validateMedicoExists(matricula, medico));
    }


    validateMedicoExists(matricula, medico) {
        return !medico ?
            Promise.reject(new MedicoNotFoundError(matricula)) :
            Promise.resolve(medico);
    }


    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default MedicoService;
