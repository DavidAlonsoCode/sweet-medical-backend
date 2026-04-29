import { TurnoDuplicatedError } from "../errors/turno.errors.js";

export function medicoHasTurno(turnosMedico, fechaHoraTurno) {
    const tiempoMinimo = 15 * 60 * 1000; // 15 minutos en milisegundos
    const medicoTieneTurno = turnosMedico.some(turno => {
        if (turno.estado === 'CANCELADO') return false
        // De momento cada turno dura 15 minutos
        const diferenciaTiempo = Math.abs(turno.fechaHora.getTime() - fechaHoraTurno.getTime())
        return diferenciaTiempo < tiempoMinimo
        });

    return medicoTieneTurno ?
        Promise.reject(new TurnoDuplicatedError(fechaHoraTurno.toLocaleString())) :
        Promise.resolve();
}