import PacienteService from "../services/paciente.service.js";

class PacienteController {
    constructor({ pacienteService = PacienteService.instance() } = {}) {
        this.pacienteService = pacienteService;
    }

    // Pasa los datos del nuevo paciente al servicio y responde con el ID creado.
    createPaciente(req, res, next) {
        return this.pacienteService
            .createPaciente(req.body) // Le pasa el JSON del body al servicio.
            .then((id) => res.status(201).json({ id })) // Si all va bien, responde 201 (Creado).
            .catch(next); // Si algo falla, se lo pasa al manejador de errores.
    }

    // Pide todos los pacientes al servicio y los devuelve como JSON.
    getPacientes(req, res, next) {
        // Sacamos los query params. Si no vienen, usamos 1 y 10 por defecto.
        const page = parseInt(req.query.page) || 1;  // tambien los hacemos Int, porque son Strings
        const limit = parseInt(req.query.limit) || 10;

        return this.pacienteService
            .getPacientes(page, limit) // Le pasamos los números al service
            .then((resultado) => res.status(200).json(resultado))
            .catch(next);
    }

    // Pide un paciente específico por DNI y lo devuelve.
    getPacienteByDni(req, res, next) {
        return this.pacienteService
            .getPacienteByDni(req.params.dni) // Saca el DNI de la URL (ej: /pacientes/35123456)
            .then((paciente) => res.status(200).json(paciente))
            .catch(next);
    }

    // Pasa los datos de actualización al servicio.
    updatePacienteByDni(req, res, next) {
        return this.pacienteService
            .updatePacienteByDni(req.params.dni, req.body)
            .then((paciente) => res.status(200).json(paciente))
            .catch(next);
    }

    // Le dice al servicio que elimine un paciente.
    deletePacienteByDni(req, res, next) {
        return this.pacienteService
            .deletePacienteByDni(req.params.dni)
            .then(() => res.status(204).send()) // 204 = "Todo ok, pero no te devuelvo nada".
            .catch(next);
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default PacienteController;