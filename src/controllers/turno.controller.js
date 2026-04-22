import TurnoService from '../services/turno.service.js';

class TurnoController {

    constructor({
        turnoService = TurnoService.instance()
    } = {}) {
        this.turnoService = turnoService;
    }

    createTurno(req, res) {
        // El catch trapa cualquier error de la capa de servicio
        // y lo devuelve como una respuesta 4xx o 5xx.
        return this.turnoService.createTurno(req.body)
            .then(id => res.status(201).json({ id }))
            .catch(error => res.status(error.statusCode || 400).json({ message: error.message }));
    }

    getAllTurnos(req, res, next) { // Se añade 'next' para consistencia.
        return this.turnoService.getTurnos()
            .then(turnos => res.status(200).json(turnos))
            .catch(error => res.status(error.statusCode || 400).json({ message: error.message }));
    }

    getTurnoById(req, res, next) { // Se añade 'next' para consistencia.
        return this.turnoService.getTurnoById(req.params.id)
            .then(turno => res.status(200).json(turno))
            .catch(error => res.status(error.statusCode || 404).json({ message: error.message }));
    }

    cancelTurno(req, res, next) { // Se añade 'next' para consistencia.
        return this.turnoService.cancelTurno(req.params.id)
            .then(id => res.status(200).json({ message: `Turno con ID ${id} cancelado exitosamente.` }))
            .catch(error => res.status(error.statusCode || 400).json({ message: error.message }));
    }

    /*
    getTurnosByMedicoMatricula(req, res, next) { // Se añade 'next' para consistencia.
        const { matriculaMedico } = req.params;
        return this.turnoService.getTurnosByMedicoMatricula(matriculaMedico)
            .then(turnos => res.status(200).json(turnos))
            .catch(error => res.status(error.statusCode || 400).json({ message: error.message }));
    }*/


    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default TurnoController;
