import { MedicoNoDisponibleError } from "../errors/turno.errors.js";

function medicoAvailable(medico, fechaHoraTurno) {
  return medico.estaDisponible(fechaHoraTurno)
    ? Promise.resolve()
    : Promise.reject(
        new MedicoNoDisponibleError(
          medico.matricula,
          fechaHoraTurno.toLocaleString(),
        ),
      );
}

export default medicoAvailable;
