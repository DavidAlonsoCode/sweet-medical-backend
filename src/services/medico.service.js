import Medico from '../domain/Medico.js';
import { MedicoAlreadyExistsError, MedicoNotFoundError } from '../errors/medico.errors.js';
import MedicoRepository from '../repositories/medico.repository.js';

class MedicoService {

    constructor({
        medicoRepository = MedicoRepository.instance()
    } = {}) {
        this.medicoRepository = medicoRepository;
    }


    createMedico(medicoData) {

        return Promise.resolve()
            .then(() => {
                //El constructor de medico valida que tenga todos los campos, si no devuelve error MedicoMissingFieldsError
                const nuevoMedico = new Medico(medicoData);

                //Si es valido, validar que no sea pre-existente y crearlo
                return this.medicoRepository.getMedicoByMatricula(nuevoMedico.matricula)
                    .then(medicoExistente => {
                        if (medicoExistente) {
                            return Promise.reject(new MedicoAlreadyExistsError(nuevoMedico.matricula));
                        }

                        // Instancia de dominio
                        return this.medicoRepository.createMedico(nuevoMedico);
                    });
            })
            .then(medicoGuardado => medicoGuardado.id);
        //Si la promesa anterior se ejecuta con exito, sucede esto ultimo, es decir, se retorna el id
    }


    getMedicos() {
        return this.medicoRepository.getAllMedicos(); //aca se ve que getMedicos en realidad es un pasamanos
    }

    getMedicoByMatricula(matricula) {
        return this.medicoRepository.getMedicoByMatricula(matricula)
            .then(medicoData => this.validateMedicoExists(matricula, medicoData))
            .then(medicoData => new Medico(medicoData));
    }


    updateMedicoByMatricula(matricula, medicoUpdateData) {
        return this.medicoRepository.getMedicoByMatricula(matricula)
            .then(medicoData => this.validateMedicoExists(matricula, medicoData))
            .then(medicoData => {
                //Instancia el dominio para poder usar las reglas de negocio
                const medico = new Medico(medicoData);

                //Validar la disponibilidad si es parte del update
                if (medicoUpdateData.disponibilidades && Array.isArray(medicoUpdateData.disponibilidades)) {
                    // Vaciamos la lista actual para que el dominio no detecte superposiciones con los horarios viejos
                    medico.disponibilidades = [];
                    medicoUpdateData.disponibilidades.forEach(disp => {
                        medico.agregarDisponibilidad(disp.dia, disp.inicio, disp.fin);
                    });
                }

                // Limitar que campos se pueden editar
                const camposEditables = ['nombre', 'usuario', 'especialidades', 'sedes', 'practicas'];
                camposEditables.forEach(campo => {

                    // Solo actualizamos si los nuevos datos trajeron ese campo
                    if (medicoUpdateData[campo] !== undefined) {
                        medico[campo] = medicoUpdateData[campo];
                    }
                });

                //Re-validar
                medico.validar();

                //Almacenar si todo salio bien
                return this.medicoRepository.updateMedicoByMatricula(matricula, medico);
            });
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
