import TurnoRepository from "../repositories/turno.repository.js";
import MedicoService from "./medico.service.js";
import medicoAvailable from "../validators/medicoAvailable.js";
import PacienteService from "./paciente.service.js"
import { turnoExists } from "../validators/turnoExists.js";
import { verifyCancelTime } from "../validators/turnoVerifyCancelTime.js";
import { medicoHasTurno } from "../validators/medicoHasTurno.js";
import Turno from "../domain/Turno.js";
import {MedicoNoBrindaServicioError, TurnoError} from "../errors/turno.errors.js";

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
      const {
          pacienteDni,
          medicoMatricula,
          fecha,
          hora,
          especialidad,
          practica,
          sede
      } = turnoData;

      const [day, month, year] = fecha.split("-").map(Number);
      const [hours, minutes] = hora.split(":").map(Number);
      const fechaHoraTurno = new Date(year, month - 1, day, hours, minutes);

      return Promise.resolve()
          .then(() => this.pacienteService.getPacienteByDni(pacienteDni))
          .then(() => this.medicoService.getMedicoByMatricula(medicoMatricula))
          .then((medico) => {

              // Valido la SEDE
              const trabajaEnSede = medico.sedes && medico.sedes.some(
                  (s) => s.nombre.toLowerCase() === sede.toLowerCase()
              );
              if (!trabajaEnSede) {
                  throw new MedicoNoBrindaServicioError(medico.matricula || medicoMatricula, sede);
              }

              // Valido la ESPECIALIDAD
              if (especialidad) {
                  const ofreceEspecialidad = medico.especialidades && medico.especialidades.some(
                      (esp) => esp.nombre.toLowerCase() === especialidad.toLowerCase()
                  );
                  if (!ofreceEspecialidad) {
                      throw new MedicoNoBrindaServicioError(medico.matricula || medicoMatricula, especialidad);
                  }
              }

              // Valido la PRACTICA
              if (practica) {
                  const ofrecePractica = medico.practicas && medico.practicas.some(
                      (prac) => prac.nombre.toLowerCase() === practica.toLowerCase()
                  );
                  if (!ofrecePractica) {
                      throw new MedicoNoBrindaServicioError(medico.matricula || medicoMatricula, practica);
                  }
              }

              // Validación de Horarios
              return medicoAvailable(medico, fechaHoraTurno)
                  .then(() => this.turnoRepository.getAllTurnos({ medicoMatricula }))
                  // "medico" como tercer parámetro a medicoHasTurno para tener duracion de turno
                  .then((turnosMedico) => medicoHasTurno(turnosMedico, fechaHoraTurno, medico));
          })
          .then(() => {
              // Si OK, guardamos el turno
              const nuevoTurno = new Turno({
                  pacienteDni,
                  medicoMatricula,
                  especialidad,
                  practica,
                  sede,
                  fechaHora: fechaHoraTurno
              });
              return this.turnoRepository.createTurno({
                  pacienteDni: nuevoTurno.pacienteDni,
                  medicoMatricula: nuevoTurno.medicoMatricula,
                  especialidad: nuevoTurno.especialidad,
                  practica: nuevoTurno.practica,
                  sede: nuevoTurno.sede,
                  fechaHora: nuevoTurno.fechaHora
              });
          })
          .then((turnoCreado) => turnoCreado.id);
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

  cambiarHorarioTurno(id, nuevaFecha, nuevaHora) {
      const [day, month, year] = nuevaFecha.split("-").map(Number);
      const [hours, minutes] = nuevaHora.split(":").map(Number);
      const nuevaFechaHoraTurno = new Date(year, month - 1, day, hours, minutes);

      return this.turnoRepository.getTurnoById(id)
          .then((turno) => turnoExists(turno, id))
          .then((turno) => {
              // Validar que el turno no esté ya cancelado o realizado
              if (turno.estado === "CANCELADO" || turno.estado === "REALIZADO") {
                  throw new TurnoError(`No se puede cambiar el horario de un turno en estado ${turno.estado}.`);
              }

              // Validar regla de cancelación (debe faltar más de 1 hora para el turno ORIGINAL)
              verifyCancelTime(turno, id);

              // Validar que realmente sea "OTRO" horario
              if (turno.fechaHora.getTime() === nuevaFechaHoraTurno.getTime()) {
                  throw new TurnoError("El nuevo horario debe ser diferente al actual.");
              }

              // Traer al médico para validar la NUEVA disponibilidad
              return this.medicoService.getMedicoByMatricula(turno.medicoMatricula)
                  .then((medico) => {
                      // Validar disponibilidad general en la nueva fecha
                      return medicoAvailable(medico, nuevaFechaHoraTurno)
                          .then(() => this.turnoRepository.getAllTurnos({ medicoMatricula: medico.matricula }))
                          .then((turnosMedico) => {
                              // Truco: Filtramos el turno actual de la lista para que no "choque" consigo mismo
                              const turnosSinActual = turnosMedico.filter(t => t.id !== id);
                              return medicoHasTurno(turnosSinActual, nuevaFechaHoraTurno, medico);
                          });
                  });
          })
          .then(() => {
              // Si pasamos todas las validaciones, actualizamos el turno
              return this.turnoRepository.updateTurnoById(id, {
                  fechaHora: nuevaFechaHoraTurno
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
