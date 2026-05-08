import { TurnoEnFuturoError } from "../errors/turno.errors.js";

class Turno {
  constructor({
    pacienteDni,
    medicoMatricula,
    fechaHora, // Reemplazdo fecha y hora por fechaHora para evitar necesidad de conversiones manuales dentro del dominio
    estado = "PENDIENTE"
  }) {
    this.pacienteDni = pacienteDni;
    this.medicoMatricula = medicoMatricula;
    this.fechaHora = fechaHora;
    this.estado = estado;

    this.validar();
  }

  validar() {
    if (!this.pacienteDni || !this.medicoMatricula || !this.fechaHora) {
      throw new Error("Faltan datos obligatorios para crear el turno");
    }
  }

  marcarComoRealizado() {
    const ahora = new Date();

    if (this.fechaHora > ahora) {
      throw new TurnoEnFuturoError(this.id, this.fechaHora);
    }

    this.estado = "REALIZADO";
  }
}

export default Turno;