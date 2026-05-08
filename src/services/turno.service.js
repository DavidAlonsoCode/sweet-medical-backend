import TurnoRepository from "../repositories/turno.repository.js";
import MedicoService from "./medico.service.js";
import medicoAvailable from "../validators/medicoAvailable.js";
import PacienteService from "./paciente.service.js"
import { turnoExists } from "../validators/turnoExists.js";
import { verifyCancelTime } from "../validators/turnoVerifyCancelTime.js";
import { medicoHasTurno } from "../validators/medicoHasTurno.js";
import Turno from "../domain/Turno.js";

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
    const { pacienteDni, medicoMatricula, fecha, hora } = turnoData;

    const [day, month, year] = fecha.split("-").map(Number);
    const [hours, minutes] = hora.split(":").map(Number);
    const fechaHoraTurno = new Date(year, month - 1, day, hours, minutes);

    return Promise.resolve()
      .then(() => this.pacienteService.getPacienteByDni(pacienteDni))
      .then(() => this.medicoService.getMedicoByMatricula(medicoMatricula))
      .then((medico) => medicoAvailable(medico, fechaHoraTurno))
      .then(() =>
        this.turnoRepository.getTurnosByMedicoMatricula(medicoMatricula)
      )
      .then((turnosMedico) => medicoHasTurno(turnosMedico, fechaHoraTurno))
      .then(() => {
        const turno = {
          pacienteDni,
          medicoMatricula: medicoMatricula, // Usar el nombre que espera el dominio/repo
          fechaHora: fechaHoraTurno,
        };
        return this.turnoRepository.createTurno(turno);
      })
      .then((turnoCreado) => turnoCreado.id);
  }

  getTurnos() {
    return this.turnoRepository.getAllTurnos();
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
