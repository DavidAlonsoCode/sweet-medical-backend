import Paciente from "../domain/Paciente.js";
import PacienteRepository from "../repositories/paciente.repository.js";
import { PacienteNotFoundError, PacienteAlreadyExistsError } from "../errors/paciente.errors.js";

/*
 Decide si t.odo está en orden antes de mandar a guardar algo.
 Solo sabe de la lógica de "pacientes".
*/

// Funciones para validar si un paciente existe o no.
// Ayudan a que el código de los métodos principales sea más limpio.
const pacienteExists = (dni, paciente) => {
    return paciente ? Promise.resolve(paciente) : Promise.reject(new PacienteNotFoundError(dni));
};

const pacienteNotExists = (dni, paciente) => {
    return paciente ? Promise.reject(new PacienteAlreadyExistsError(dni)) : Promise.resolve(); // Podria ir en un validator
};

class PacienteService {
    constructor({ pacienteRepository = PacienteRepository.instance() } = {}) {
        this.pacienteRepository = pacienteRepository;
    }

    // Lógica para crear un paciente.
    createPaciente(pacienteData) {

        // Promise.resolve() genera una promesa que ya nace cumplida.
        // "PROMESA A".
        return Promise.resolve()

            // Este .then() ataja la "PROMESA A".
            // y crea automáticamente una PROMESA B
            // que envuelve al bloque de código de adentro.
            .then(() => {
                const nuevoPaciente = new Paciente(pacienteData);


                // Al poner "return" acá, le estamos diciendo a la PROMESA B: "Che, no te des por terminada hasta que esta cadena interna termine".
                // "getPacienteByDni" devuelve la PROMESA C.
                return this.pacienteRepository.getPacienteByDni(nuevoPaciente.dni)

                    // Este .then() ataja la PROMESA C. Llama a pacienteNotExists(),
                    // la cual hace su validación y escupe la PROMESA D
                    // (se rechaza si el DNI ya existe, se resuelve si está OK).
                    .then((paciente) => pacienteNotExists(nuevoPaciente.dni, paciente))

                    // Este .then() ataja la PROMESA D. Llama a createPaciente() en el
                    // repo, que guarda el dato en memoria y devuelve la PROMESA E
                    // (que trae el objeto del paciente ya guardado).
                    .then(() => this.pacienteRepository.createPaciente(nuevoPaciente));
            })

            // Como pusimos el "return" al llamar "getPacienteByDni", este último .then() de acá
            // abajo ataja directamente el resultado de la PROMESA E.
            // Recibe el "pacienteGuardado", le saca el ".id", y lo retorna.
            // Al retornar ese ID (que es un string), este .then() lo
            // envuelve y crea la última promesa de la cadena: la PROMESA F.
            .then((pacienteGuardado) => pacienteGuardado.id);
    }

    // Simplemente le pide todos los pacientes al repositorio, teniendo en cuenta la paginacion.
    getPacientes(page, limit) {
        return this.pacienteRepository.getAllPacientes(page, limit);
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