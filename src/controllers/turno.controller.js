import TurnoService from "../services/turno.service.js";

class TurnoController {
    constructor({ turnoService = TurnoService.instance() } = {}) {
        this.turnoService = turnoService;
    }

    createTurno(req, res, next) {
        return this.turnoService
            .createTurno(req.body)
            .then((id) => res.status(201).json({ id }))
            .catch(next);
    }

    getAllTurnos(req, res, next) {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        // Separamos page y limit del resto de los filtros
        const { page: p, limit: l, ...filtros } = req.query;

        return this.turnoService
            .getTurnos(page, limit, filtros)
            .then((turnos) => res.status(200).json(turnos))
            .catch(next);
    }

    getTurnoById(req, res, next) {
        return this.turnoService
            .getTurnoById(req.params.id)
            .then((turno) => res.status(200).json(turno))
            .catch(next);
    }

    cancelTurno(req, res, next) {
        return this.turnoService
            .cancelTurno(req.params.id)
            .then((id) =>
                res.status(200).json({ message: `Turno con ID ${id} cancelado exitosamente.` })
            )
            .catch(next);
    }
    /*
    markTurnoAsRealizado(req, res, next) {
        const { id } = req.params;

        return this.turnoService
            .marcarTurnoComoRealizado(id)
            .then((idActualizado) => {
                res.status(200).json({
                    message: `El turno con ID ${idActualizado} ha sido marcado como REALIZADO correctamente.`,
                });
            })
            .catch(next);
    }
    */
    cambiarHorarioTurno(req, res, next) {
        const { id } = req.params;
        const { fecha, hora } = req.body;

        return this.turnoService
            .cambiarHorarioTurno(id, fecha, hora)
            .then((idActualizado) => {
                res.status(200).json({
                    message: `El horario del turno con ID ${idActualizado} ha sido modificado exitosamente.`,
                });
            })
            .catch(next);
    }

    getTurnosDisponibles(req, res, next) {
        return this.turnoService
            .buscarTurnosDisponibles(req.query)
            .then((turnos) => res.status(200).json(turnos))
            .catch(next);
    }

    updateTurno(req, res, next) {
        const { id } = req.params;
        const { estado, fecha, hora, rol } = req.body;

        // Si mandan estado CONFIRMADO
        if (estado === "CONFIRMADO") {
            return this.turnoService
                .confirmarTurno(id)
                .then((idActualizado) => res.status(200).json({ message: `Turno ${idActualizado} confirmado exitosamente.` }))
                .catch(next);
        }

        // Si mandan estado REALIZADO
        if (estado === "REALIZADO") {
            return this.turnoService
                .marcarTurnoComoRealizado(id)
                .then((idActualizado) => res.status(200).json({ message: `Turno ${idActualizado} marcado como REALIZADO.` }))
                .catch(next);
        }

        // Si mandan fecha y hora (Reprogramación)
        if (fecha && hora) {
            return this.turnoService
                .cambiarHorarioTurno(id, fecha, hora, rol)
                .then((idActualizado) => res.status(200).json({ message: `Horario del turno ${idActualizado} modificado exitosamente.` }))
                .catch(next);
        }

        return res.status(400).json({ error: "No se enviaron datos válidos para actualizar." });
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default TurnoController;
