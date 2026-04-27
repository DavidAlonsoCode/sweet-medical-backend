import Medico from '../domain/Medico.js';
import MedicoRepository from '../repositories/medico.repository.js';
// Validadores
import { medicoExists, medicoNotExists }  from "../validators/medicoExists.js";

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

                //Es necesario validar que el medico no exista ya, para evitar repetirlo
                return this.medicoRepository.getMedicoByMatricula(nuevoMedico.matricula)
                    .then(medico => medicoNotExists(matricula, medico))
                    .then(() => this.medicoRepository.createMedico(nuevoMedico))
            })
            .then(medicoGuardado => medicoGuardado.id);
        //Si la promesa anterior se ejecuta con exito, sucede esto ultimo, es decir, se retorna el id
    }


    getMedicos() {
        return this.medicoRepository.getAllMedicos(); //aca se ve que getMedicos en realidad es un pasamanos
    }

    getMedicoByMatricula(matricula) {
        return this.medicoRepository.getMedicoByMatricula(matricula)
            .then(medicoData => medicoExists(matricula, medicoData))
            .then(medicoData => new Medico(medicoData));
    }


    updateMedicoByMatricula(matricula, medicoUpdateData) {
        return this.medicoRepository.getMedicoByMatricula(matricula)
            .then(medicoData => medicoExists(matricula, medicoData))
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
            .then(medico => medicoExists(matricula, medico));
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default MedicoService;
