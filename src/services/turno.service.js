import TurnoRepository from "../repositories/turno.repository.js";
import MedicoService from "./medico.service.js";
import medicoAvailable from "../validators/medicoAvailable.js";
import PacienteService from "./paciente.service.js"
import { turnoExists } from "../validators/turnoExists.js";
import { verifyCancelTime } from "../validators/turnoVerifyCancelTime.js";
import { medicoHasTurno } from "../validators/medicoHasTurno.js";
import Turno from "../domain/Turno.js";
import { MedicoNoBrindaServicioError } from "../errors/turno.errors.js";

class TurnoService {
  constructor({
    turnoRepository = TurnoRepository.instance(),
    medicoService = MedicoService.instance(),
    pacienteService = PacienteService.instance(),
  } = {}) {
    this.turnoRepository = turnoRepository;
    this.medicoService = medicoService;
    this.pacienteService = pacienteService;
  }

  createTurno(turnoData) {
    return Promise.resolve()
      .then(() => {
        const nuevoTurno = new Turno(turnoData);

        return Promise.all([
          this.pacienteService.getPacienteByDni(nuevoTurno.pacienteDni),
          this.medicoService.getMedicoByMatricula(nuevoTurno.medicoMatricula)
        ]).then(([paciente, medico]) => {

          this._validarRequisitosMedico(medico, nuevoTurno);

          return medicoAvailable(medico, nuevoTurno.fechaHora)
            .then(() => this.turnoRepository.getAllTurnos({ medicoMatricula: medico.matricula }))
            .then((turnos) => medicoHasTurno(turnos, nuevoTurno.fechaHora, medico));
        })
          .then(() => this.turnoRepository.createTurno(nuevoTurno));
      })
      .then((turnoGuardado) => turnoGuardado.id);
  }

  _validarRequisitosMedico(medico, turno) {
    // 1. Validar Sede
    const trabajaSede = medico.sedes?.some(s => s.id.toString() === turno.sede);
    if (!trabajaSede) throw new MedicoNoBrindaServicioError(medico.matricula, turno.sede);

    // 2. Validar Práctica
    if (turno.practica) {
      const tienePrac = medico.practicas?.some(p => p.id.toString() === turno.practica);
      if (!tienePrac) throw new MedicoNoBrindaServicioError(medico.matricula, turno.practica);
    }

    // 3. Validar Especialidad
    const tieneEsp = medico.especialidades?.some(e => e.id.toString() === turno.especialidad);
    if (!tieneEsp) throw new MedicoNoBrindaServicioError(medico.matricula, turno.especialidad);

  }

  getTurnos(filtros = {}) {
    return this.turnoRepository.getAllTurnos(filtros);
  }

  getTurnoById(id) {
    return this.turnoRepository
      .getTurnoById(id)
      .then((turno) => turnoExists(turno, id));
  }

  cancelTurno(id) {
    return this.turnoRepository
      .getTurnoById(id)
      .then((turno) => turnoExists(turno, id))
      .then((turno) => {
        // Validar que el turno no esté ya cancelado
        if (turno.estado === "CANCELADO") {
          return Promise.resolve(turno.id);
        }
        verifyCancelTime(turno, id); // verifica que se pueda cancelar todavia
        return this.turnoRepository.deleteTurnoById(id);
      })
      .then((canceledTurno) => canceledTurno.id);
  }

  marcarTurnoComoRealizado(id) {
    return this.turnoRepository
      .getTurnoById(id)
      .then((turnoData) => turnoExists(turnoData, id))
      .then((turnoData) => {

        const turno = new Turno(turnoData);

        // El dominio valida si es futuro y cambia el estado
        turno.marcarComoRealizado();

        // Persistimos solo el cambio de estado
        return this.turnoRepository.updateTurnoById(id, {
          estado: turno.estado
        });
      })
      .then((turnoActualizado) => turnoActualizado.id);
  }

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default TurnoService;
