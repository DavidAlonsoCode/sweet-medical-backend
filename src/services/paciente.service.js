import Paciente from "../domain/Paciente.js";
import PacienteRepository from "../repositories/paciente.repository.js";
import { PacienteNotFoundError, PacienteAlreadyExistsError } from "../errors/paciente.errors.js";

/*
 Decide si all está en orden antes de mandar a guardar algo.
 No sabe de HTTP, solo de la lógica de "pacientes".
*/

// Funciones para validar si un paciente existe o no.
// Ayudan a que el código de los métodos principales sea más limpio.
const pacienteExists = (dni, paciente) => {
    return paciente ? Promise.resolve(paciente) : Promise.reject(new PacienteNotFoundError(dni));
};

const pacienteNotExists = (dni, paciente) => {
    return paciente ? Promise.reject(new PacienteAlreadyExistsError(dni)) : Promise.resolve();
};

class PacienteService {
    constructor({ pacienteRepository = PacienteRepository.instance() } = {}) {
        this.pacienteRepository = pacienteRepository;
    }

    // Lógica para crear un paciente.
    createPaciente(pacienteData) {
        return Promise.resolve()
            .then(() => {
                //  Crea un objeto de dominio Paciente. Si faltan campos, falla.
                const nuevoPaciente = new Paciente(pacienteData);

                // Verifica que no exista ya un paciente con ese DNI.
                return this.pacienteRepository
                    .getPacienteByDni(nuevoPaciente.dni)
                    .then((paciente) => pacienteNotExists(nuevoPaciente.dni, paciente))
                    // 3. Si OK, le pide al repositorio que lo guarde.
                    .then(() => this.pacienteRepository.createPaciente(nuevoPaciente));
            })
            // 4. Devuelve solo el ID del paciente creado.
            .then((pacienteGuardado) => pacienteGuardado.id);
    }

    // Simplemente le pide todos los pacientes al repositorio.
    getPacientes() {
        return this.pacienteRepository.getAllPacientes();
    }

    // Busca un paciente y, si lo encuentra, lo devuelve como un objeto de dominio.
    getPacienteByDni(dni) {
        return this.pacienteRepository
            .getPacienteByDni(dni)
            .then((pacienteData) => pacienteExists(dni, pacienteData)) // Valida que exista.
            .then((pacienteData) => new Paciente(pacienteData)); // Lo convierte en un objeto Paciente.
    }

    // Lógica para actualizar un paciente.
    updatePacienteByDni(dni, pacienteUpdateData) {
        return this.pacienteRepository
            .getPacienteByDni(dni)
            .then((pacienteData) => pacienteExists(dni, pacienteData)) // Asegura que el paciente exista.
            .then((pacienteData) => {
                const paciente = new Paciente(pacienteData);

                // Define qué campos se pueden editar para no cambiar datos sensibles como el DNI.
                const camposEditables = ["nombre", "usuario", "obraSocial", "plan"];
                camposEditables.forEach((campo) => {
                    // Si el dato nuevo viene en el JSON, lo actualiza.
                    if (pacienteUpdateData[campo] !== undefined) {
                        paciente[campo] = pacienteUpdateData[campo];
                    }
                });

                // Vuelve a validar el objeto completo por si algo quedó mal.
                paciente.validar();
                
                // Manda a guardar el objeto actualizado.
                return this.pacienteRepository.updatePacienteByDni(dni, paciente);
            });
    }

    // Lógica para eliminar un paciente.
    deletePacienteByDni(dni) {
        return this.pacienteRepository
            .deletePacienteByDni(dni)
            // Valida que el paciente que se intentó borrar realmente existía.
            // Si no, pacienteExists tira error 404.
            .then((paciente) => pacienteExists(dni, paciente));
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default PacienteService;