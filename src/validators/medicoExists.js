import { MedicoNotFoundError, MedicoAlreadyExistsError } from '../errors/medico.errors.js';

function medicoExists(matricula, medico) {
    return medico ?
        Promise.resolve(medico) :
        Promise.reject(new MedicoNotFoundError(matricula));
}

function medicoNotExists(matricula, medico) {
    return medico ?
        Promise.reject(new MedicoAlreadyExistsError(matricula)):
        Promise.resolve();

}

export { medicoExists, medicoNotExists } ;