import TurnoRepository from "../repositories/turno.repository.js";
import MedicoService from "./medico.service.js";
import NotificacionService from "./notificacion.service.js";
import { medicoAvailable, medicoHasTurno } from "../validators/medicoDisponibilidad.js";
import PacienteService from "./paciente.service.js"
import { turnoExists, verifyCancelTime } from "../validators/turnoControl.js";
import Turno from "../domain/Turno.js";
import {MedicoNoBrindaServicioError, TurnoError} from "../errors/turno.errors.js";
import CoberturaService from "./cobertura.service.js";
import EspecialidadModel from "../models/especialidad.model.js";

class TurnoService {
  constructor({
    turnoRepository = TurnoRepository.instance(),
    medicoService = MedicoService.instance(),
    pacienteService = PacienteService.instance(),
    notificacionService = NotificacionService.instance(),
  } = {}) {
    this.turnoRepository = turnoRepository;
    this.medicoService = medicoService;
    this.pacienteService = pacienteService;
    this.notificacionService = notificacionService;
  }

    createTurno(turnoData) {

    // Convertimos fecha + hora a Date real
    const [dia, mes, anio] = turnoData.fecha.split('-');

    const fechaHoraReal = new Date(
        `${anio}-${mes}-${dia}T${turnoData.hora}:00`
    );

    const turnoAProcesar = {
        ...turnoData,
        fechaHora: fechaHoraReal
    };

    return Promise.resolve()

        // Buscar paciente y médico
        .then(() => {

            return Promise.all([
                this.pacienteService.getPacienteByDni(
                    turnoAProcesar.pacienteDni
                ),

                this.medicoService.getMedicoByMatricula(
                    turnoAProcesar.medicoMatricula
                )
            ]);
        })

        .then(([paciente, medico]) => {

            // Validaciones
            this._validarRequisitosMedico(
                medico,
                turnoAProcesar
            );

            return medicoAvailable(
                medico,
                turnoAProcesar.fechaHora
            )

                .then(() =>
                    this.turnoRepository.getAllTurnos({
                        medicoMatricula: medico.matricula
                    })
                )

                .then((resultado) =>
                    medicoHasTurno(
                        resultado.data,
                        turnoAProcesar.fechaHora,
                        medico
                    )
                )

                .then(() => ({
                    paciente,
                    medico
                }));
        })

        // Crear turno
        .then(({ paciente, medico }) => {

            return this.turnoRepository
                .createTurno(turnoAProcesar)

                .then((turnoCreado) => {

                    let promesaServicio;

                    // Buscar nombre de especialidad
                    if (turnoAProcesar.especialidad) {

                        promesaServicio =
                            EspecialidadModel
                                .findById(
                                    turnoAProcesar.especialidad
                                )

                                .then((especialidad) =>
                                    `la especialidad ${especialidad.nombre}`
                                );

                    }

                    // Fallback por si no hay especialidad
                    else {

                        promesaServicio =
                            Promise.resolve("el servicio solicitado");
                    }

                    return promesaServicio

                        .then((servicioSolicitado) => {

                            // Formatear fecha
                            const fechaFormateada =
                                turnoAProcesar.fechaHora.toLocaleDateString(
                                    'es-AR'
                                );

                            // Formatear hora
                            const horaFormateada =
                                turnoAProcesar.fechaHora.toLocaleTimeString(
                                    'es-AR',
                                    {
                                        hour: '2-digit',
                                        minute: '2-digit'
                                    }
                                );

                            // Crear notificación
                            return this.notificacionService
                                .createNotificacion({

                                    destinatario:
                                        turnoAProcesar.medicoMatricula,

                                    remitente: "sistema",

                                    mensaje:
                                        `El paciente ${paciente.nombre || paciente.dni} ` +
                                        `solicitó un turno para ${servicioSolicitado} ` +
                                        `el ${fechaFormateada} a las ${horaFormateada}.`
                                })

                                .then(() => turnoCreado._id);
                        });
                });
        });
}

  _validarRequisitosMedico(medico, turno) {
      const trabajaSede = medico.sedes?.some(s => {
          // sacamos el ObjectId de la propiedad correcta, se podria usar lean() en repository al traer medico
          const sedePlana = s.toObject ? s.toObject() : s;
          const idSede = sedePlana.id;

          // Validamos que exista y lo comparamos
          return idSede && idSede.toString() === turno.sede;
      });

  if (!trabajaSede)
    throw new MedicoNoBrindaServicioError(
      medico.matricula,
      turno.sede
    );

  if (turno.practica) {
    const tienePrac = medico.practicas?.some(
      p => p.id.toString() === turno.practica
    );
    if (!tienePrac)
      throw new MedicoNoBrindaServicioError(
        medico.matricula,
        turno.practica
      );
  }

  const tieneEsp = medico.especialidades?.some(
    e => e.id.toString() === turno.especialidad
  );
  if (!tieneEsp)
    throw new MedicoNoBrindaServicioError(
      medico.matricula,
      turno.especialidad
    );
}

    getTurnos(page, limit, filtros) {
        return this.turnoRepository.getAllTurnos(filtros, page, limit)
            .then((resultado) => {
                return {
                    // Transformo los datos crudos de Mongo en objetos de nuestra clase Turno
                    data: resultado.data.map((data) => new Turno(data)),
                    meta: resultado.meta
                };
            });
    }

  getTurnoById(id) {
    return this.turnoRepository
      .getTurnoById(id)
      .then((turno) => turnoExists(turno, id));
  }

  confirmarTurno(id) {

    return this.turnoRepository
        .getTurnoById(id)

        .then((turnoData) => turnoExists(turnoData, id))

        .then((turnoData) => {

            // Validar que no esté cancelado
            if (turnoData.estado === "CANCELADO") {
                throw new TurnoError(
                    "No se puede confirmar un turno cancelado."
                );
            }

            // Actualizar estado
            return this.turnoRepository.updateTurnoById(id, {
                estado: "CONFIRMADO"
            });
        })

        .then((turnoActualizado) => {

            // Formatear fecha y hora
            const fechaFormateada =
                new Date(turnoActualizado.fechaHora)
                    .toLocaleString('es-AR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                    });

            // Notificar al paciente
            return this.notificacionService
                .createNotificacion({

                    destinatario:
                        turnoActualizado.pacienteDni,

                    remitente: "sistema",

                    mensaje:
                        `Su turno para la fecha ${fechaFormateada} ` +
                        `ha sido confirmado.`
                })

                .then(() => turnoActualizado.id);
        });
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
        return this.turnoRepository.deleteTurnoById(id).then(() => turno);
      })
        .then((canceledTurno) => {

        // Formatear fecha y hora
        const fechaFormateada =
            new Date(canceledTurno.fechaHora)
                .toLocaleString('es-AR', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                });

        return Promise.all([

            // Notificar al médico
            this.notificacionService.createNotificacion({
                destinatario: canceledTurno.medicoMatricula,

                remitente: "sistema",

                mensaje:
                    `El turno del paciente con DNI ${canceledTurno.pacienteDni} ` +
                    `asignado para la fecha ${fechaFormateada} ` +
                    `ha sido cancelado.`,
            }),

            // Notificar al paciente
            this.notificacionService.createNotificacion({
                destinatario: canceledTurno.pacienteDni,

                remitente: "sistema",

                mensaje:
                    `Su turno con el médico ${canceledTurno.medicoMatricula} ` +
                    `asignado para la fecha ${fechaFormateada} ` +
                    `ha sido cancelado.`,
            })

        ]).then(() => canceledTurno.id);
    });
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
                          .then((resultado) => {

                            const turnosSinActual =
                            resultado.data.filter(t => t.id !== id);

                            return medicoHasTurno(
                            turnosSinActual,
                            nuevaFechaHoraTurno,
                            medico
                            );
                        });
                  });
          })
          .then(() => {
              // Si pasamos todas las validaciones, actualizamos el turno
              return this.turnoRepository.updateTurnoById(id, {
                  fechaHora: nuevaFechaHoraTurno
              });
          })
          .then((turnoActualizado) => {
          return Promise.all([
              this.notificacionService.createNotificacion({
                  destinatario: turnoActualizado.medicoMatricula,
                  remitente: "sistema",
                  mensaje: `El turno fue reprogramado para el ${turnoActualizado.fechaHora.toLocaleDateString('es-AR')} a las ${turnoActualizado.fechaHora.toLocaleTimeString('es-AR', {
                      hour: '2-digit',
                      minute: '2-digit'
                  })}.`
              }),

              this.notificacionService.createNotificacion({
                  destinatario: turnoActualizado.pacienteDni,
                  remitente: "sistema",
                  mensaje: `Tu turno fue reprogramado para el ${turnoActualizado.fechaHora.toLocaleDateString('es-AR')} a las ${turnoActualizado.fechaHora.toLocaleTimeString('es-AR', {
                      hour: '2-digit',
                      minute: '2-digit'
                  })}.`
              })
          ])
          .then(() => turnoActualizado.id);
      });
  }

    buscarTurnosDisponibles(filtros) {
        const { pacienteDni, medicoMatricula, especialidad, practica, sede, fechaDesde, fechaHasta } = filtros;

        if (!pacienteDni) {
            return Promise.reject(new TurnoError("El DNI del paciente es obligatorio para calcular las coberturas.", 400));
        }

        const coberturaService = CoberturaService.instance();

        return this.pacienteService.getPacienteByDni(pacienteDni)
            .then(paciente => {
                // Le pasamos un limit alto y sacamos el array de "resultadoMedicos.data"
                return this.medicoService.getMedicos({ limit: 1000 })
                    .then(resultadoMedicos => {
                        let medicosFiltrados = resultadoMedicos.data;

                        if (medicoMatricula) medicosFiltrados = medicosFiltrados.filter(m => m.matricula === medicoMatricula);
                        if (especialidad) medicosFiltrados = medicosFiltrados.filter(m => m.especialidades && m.especialidades.some(e => e.nombre.toLowerCase() === especialidad.toLowerCase()));
                        if (practica) medicosFiltrados = medicosFiltrados.filter(m => m.practicas && m.practicas.some(p => p.nombre.toLowerCase() === practica.toLowerCase()));
                        if (sede) medicosFiltrados = medicosFiltrados.filter(m => m.sedes && m.sedes.some(s => s.nombre.toLowerCase() === sede.toLowerCase()));

                        return { paciente, medicosFiltrados };
                    });
            })
            .then(({ paciente, medicosFiltrados }) => {
                // TODO: Refactorizar paginación al migrar a MongoDB.
                // Se usa un limit alto (10000) temporalmente para traer toda la colección en memoria y poder cruzar los datos.
                return this.turnoRepository.getAllTurnos({}, 1, 10000)
                    .then(resultadoTurnos => {
                        const turnosOcupados = resultadoTurnos.data; // Extraemos el array del objeto paginado
                        let turnosDisponibles = [];

                        const desde = fechaDesde ? new Date(fechaDesde) : new Date();
                        const hasta = fechaHasta ? new Date(fechaHasta) : new Date(new Date().setDate(new Date().getDate() + 15));
                        const diasSemana = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

                        medicosFiltrados.forEach(medico => {
                            const duracionMins = medico.calcularDuracionTurno();

                            let servicioBuscado = null;
                            if (especialidad) servicioBuscado = medico.especialidades.find(e => e.nombre.toLowerCase() === especialidad.toLowerCase());
                            else if (practica) servicioBuscado = medico.practicas.find(p => p.nombre.toLowerCase() === practica.toLowerCase());
                            else servicioBuscado = (medico.especialidades[0] || medico.practicas[0]);

                            const costoBase = servicioBuscado ? (servicioBuscado.costo || 15000) : 15000;

                            let nombreOS = null;
                            if (paciente.obraSocial) {
                                if (typeof paciente.obraSocial === 'string') {
                                    nombreOS = paciente.obraSocial; // Por si viene como texto plano
                                } else if (paciente.obraSocial.nombre) {
                                    nombreOS = paciente.obraSocial.nombre; // Por si viene como objeto estructurado
                                }
                            }
                            const infoCobertura = coberturaService.calcularCobertura(nombreOS, paciente.plan, costoBase);

                            for (let d = new Date(desde); d <= hasta; d.setDate(d.getDate() + 1)) {
                                const nombreDia = diasSemana[d.getDay()];
                                const disponibilidadesDelDia = medico.disponibilidades.filter(disp => disp.dia === nombreDia);

                                disponibilidadesDelDia.forEach(disp => {
                                    const [hInicio, mInicio] = disp.inicio.split(':').map(Number);
                                    const [hFin, mFin] = disp.fin.split(':').map(Number);

                                    let horaActual = new Date(d);
                                    horaActual.setHours(hInicio, mInicio, 0, 0);

                                    const horaFinal = new Date(d);
                                    horaFinal.setHours(hFin, mFin, 0, 0);

                                    while (horaActual < horaFinal) {
                                        const estaOcupado = turnosOcupados.some(t =>
                                            t.medicoMatricula === medico.matricula &&
                                            t.fechaHora.getTime() === horaActual.getTime() &&
                                            t.estado !== "CANCELADO"
                                        );

                                        if (!estaOcupado && horaActual > new Date()) {
                                            turnosDisponibles.push({
                                                medico: medico.nombre,
                                                matricula: medico.matricula,
                                                especialidad: servicioBuscado ? servicioBuscado.nombre : 'Consulta',
                                                sede: sede || (medico.sedes.length > 0 ? medico.sedes[0].nombre : '-'),
                                                fecha: horaActual.toLocaleDateString('es-AR'),
                                                hora: horaActual.toLocaleTimeString('es-AR', {hour: '2-digit', minute:'2-digit'}),
                                                nivelCobertura: infoCobertura.nivelCobertura,
                                                costoEstimado: infoCobertura.montoAbonar,
                                                _fechaOriginal: new Date(horaActual)
                                            });
                                        }
                                        horaActual = new Date(horaActual.getTime() + duracionMins * 60000);
                                    }
                                });
                            }
                        });

                        const sortBy = filtros.sortBy || 'fecha';
                        const order = filtros.order || 'asc';

                        turnosDisponibles.sort((a, b) => {
                            if (sortBy === 'costo') {
                                return order === 'asc' ? a.costoEstimado - b.costoEstimado : b.costoEstimado - a.costoEstimado;
                            } else {
                                return order === 'asc' ? a._fechaOriginal - b._fechaOriginal : b._fechaOriginal - a._fechaOriginal;
                            }
                        });

                        turnosDisponibles.forEach(t => delete t._fechaOriginal);

                        // --- PAGINACIÓN DEL RESULTADO FINAL ---
                        const page = parseInt(filtros.page) || 1;
                        const limit = parseInt(filtros.limit) || 10;
                        const startIndex = (page - 1) * limit;
                        const endIndex = page * limit;

                        const turnosPaginados = turnosDisponibles.slice(startIndex, endIndex);

                        return {
                            data: turnosPaginados,
                            meta: {
                                totalItems: turnosDisponibles.length,
                                itemsPerPage: limit,
                                currentPage: page,
                                totalPages: Math.ceil(turnosDisponibles.length / limit)
                            }
                        };
                    });
            });
    }

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default TurnoService;
