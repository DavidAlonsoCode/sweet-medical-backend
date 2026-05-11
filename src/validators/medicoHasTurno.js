import { TurnoDuplicatedError } from "../errors/turno.errors.js";

export function medicoHasTurno(turnosMedico, fechaHoraTurno, medico) {
    const duracionMinutos = medico.calcularDuracionTurno();
    const tiempoMinimo = duracionMinutos * 60 * 1000;

    const medicoTieneTurno = turnosMedico.some((turno) => {
        if (turno.estado === "CANCELADO") return false;

        const diferenciaTiempo = Math.abs(
            turno.fechaHora.getTime() - fechaHoraTurno.getTime(),
        );
        return diferenciaTiempo < tiempoMinimo;
    });

    return medicoTieneTurno
        ? Promise.reject(new TurnoDuplicatedError(fechaHoraTurno.toLocaleString()))
        : Promise.resolve();
}
