import TurnoService from "../services/turno.service.js";
import { AccessDeniedByIDTurno} from "../errors/auth.errors.js";
import { TurnoMissingFieldsError} from "../errors/turno.errors.js";
import {Timeout as promises} from "mongodb/src";

class TurnoController {
    constructor({ turnoService = TurnoService.instance() } = {}) {
        this.turnoService = turnoService;
    }

    createTurno(req, res, next) {
        // De esta forma un paciente verificado puede crear un turno
        if (req.user?.rol === "PACIENTE") {
            req.body.pacienteDni = req.user.identificador;
        }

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

        // Verificamos el rol del usuario con los que se quiere filtrar
        // De esta forma un paciente/medico solo puede acceder a sus turnos
        if (req.user?.rol === "PACIENTE") {
            filtros.pacienteDni = req.user.identificador;
        } else if (req.user?.rol === "MEDICO") {
            filtros.medicoMatricula = req.user.identificador;
        }

        return this.turnoService
            .getTurnos(page, limit, filtros)
            .then((turnos) => res.status(200).json(turnos))
            .catch(next);
    }

    getTurnoById(req, res, next) {
        return this.turnoService
            .getTurnoById(req.params.id)
            .then((turno) => {
              // Se agrega esta validacion para prevenir scrapping de id's
              if (req.user?.rol === "PACIENTE" && turno.pacienteDni !== req.user.identificador) {
                  throw new AccessDeniedByIDTurno(req.params.id);
              } else if (req.user?.rol === "MEDICO" && turno.medicoMatricula !== req.user.identificador) {
                  throw new AccessDeniedByIDTurno(req.params.id);
              }
              return turno;
            })
            .then((turno) => res.status(200).json(turno))
            .catch(next);
    }

    cancelTurno(req, res, next) {
        return this.turnoService
            .getTurnoById(req.params.id)
            .then((turno) => {
                // Un paciente/medico solo puede cancelar su propio turno
                if (req.user?.rol === "PACIENTE" && turno.pacienteDni !== req.user.identificador) {
                    throw new AccessDeniedByIDTurno(req.params.id);
                } else if (req.user?.rol === "MEDICO" && turno.medicoMatricula !== req.user.identificador) {
                    throw new AccessDeniedByIDTurno(req.params.id);
                }
                // Si está ok, cancelamos el turno correspondiente
                return this.turnoService.cancelTurno(req.params.id);
            })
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
        const { estado, fecha, hora } = req.body;

        return this.turnoService
            .getTurnoById(id)
            .then((turno) => {

                // Un paciente/medico solo puede modificar su propio turno
                if (req.user?.rol === "PACIENTE" && turno.pacienteDni !== req.user.identificador) {
                    throw new AccessDeniedByIDTurno(id);
                } else if (req.user?.rol === "MEDICO" && turno.medicoMatricula !== req.user.identificador) {
                    throw new AccessDeniedByIDTurno(id);
                }

                // Si mandan estado CONFIRMADO
                if (estado === "CONFIRMADO") {
                    return this.turnoService
                        .confirmarTurno(id)
                        .then((idActualizado) => ({ message: `Turno ${idActualizado} confirmado exitosamente.` }))
                }

                // Si mandan estado REALIZADO
                if (estado === "REALIZADO") {
                    return this.turnoService
                        .marcarTurnoComoRealizado(id)
                        .then((idActualizado) => ({ message: `Turno ${idActualizado} marcado como REALIZADO.` }))
                }

                // Si mandan fecha y hora (Reprogramación)
                if (fecha && hora) {
                    return this.turnoService
                        .cambiarHorarioTurno(id, fecha, hora)
                        .then((idActualizado) => ({ message: `Horario del turno ${idActualizado} modificado exitosamente.` }))
                }

                throw new TurnoMissingFieldsError(req.body);
            })
            .then((responseBody) => { res.status(200).json(responseBody); })
            .catch(next);
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default TurnoController;
