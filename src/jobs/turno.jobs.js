import schedule from "node-schedule";
import NotificacionService from "../services/notificacion.service.js";
import TurnoRepository from "../repositories/turno.repository.js";

export const programarRecordatorioTurno = (turno) => {
  const notificacionService = NotificacionService.instance();
  const idTurno = turno.id || turno._id;

  // Calculamos exactamente 24 horas antes del inicio del turno
  // const fechaRecordatorio = new Date(turno.fechaHora.getTime() - 24 * 60 * 60 * 1000);
  // Test: Disparar notificación exactamente 10 segundos después de crearlo
  const fechaRecordatorio = new Date(Date.now() + 10 * 1000);

  // Si la fecha calculada ya pasó (ej: reservó un turno para hoy mismo), no programamos nada diferido
  if (fechaRecordatorio < new Date()) {
    return;
  }

  console.log(
    `[Jobs] Temporizador programado a las: ${fechaRecordatorio.toLocaleString()} para el turno ${idTurno}`,
  );

  // Programamos la tarea asignándole un nombre único (para poder cancelarla si reprograman el turno)
  schedule.scheduleJob(`recordatorio_${idTurno}`, fechaRecordatorio, () => {
    const horaFormateada = new Date(turno.fechaHora).toLocaleTimeString(
      "es-AR",
      { hour: "2-digit", minute: "2-digit" },
    );

    console.log(
      `[Jobs] ¡Alarma disparada! Creando notificación para el paciente...`,
    );
    notificacionService
      .createNotificacion({
        destinatario: turno.pacienteDni,
        remitente: "sistema",
        mensaje: `Recordatorio: Tienes un turno asignado para mañana a las ${horaFormateada} hs con el médico de matrícula ${turno.medicoMatricula}.`,
      })
      .catch((err) =>
        console.error(
          `[Jobs] Error enviando recordatorio del turno ${idTurno}:`,
          err,
        ),
      );
  });
};

export const cancelarRecordatorioTurno = (idTurno) => {
  const job = schedule.scheduledJobs[`recordatorio_${idTurno}`];
  if (job) {
    job.cancel();
    console.log(`[Jobs] Temporizador del turno ${idTurno} cancelado/removido.`);
  }
};

export const recuperarRecordatoriosProgramados = () => {
  console.log("[Jobs] Recuperando temporizadores de turnos pendientes...");
  const repository = TurnoRepository.instance();

  repository
    .getAllTurnos({}, 1, 10000)
    .then(({ data }) => {
      // Filtramos los turnos futuros que no estén cancelados ni realizados
      const turnosPendientes = data.filter(
        (t) =>
          t.estado !== "CANCELADO" &&
          t.estado !== "REALIZADO" &&
          t.fechaHora > new Date(),
      );
      turnosPendientes.forEach((turno) => programarRecordatorioTurno(turno));
      console.log(
        `[Jobs] Se recuperaron exitosamente ${turnosPendientes.length} temporizadores activos.`,
      );
    })
    .catch((err) => console.error("[Jobs] Error en la recuperación:", err));
};
