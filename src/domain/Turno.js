import { TurnoEnFuturoError } from "../errors/turno.errors.js";

class Turno {
  constructor({
    id,
    pacienteDni,
    medicoMatricula,
    especialidad, // Nuevo campo (String)
    practica,     // Nuevo campo (String)
    sede,         // Nuevo campo (String)
    fechaHora,
    estado = "PENDIENTE"
  }) {
    this.id = id;
    this.pacienteDni = pacienteDni;
    this.medicoMatricula = medicoMatricula;
    this.especialidad = especialidad;
    this.practica = practica;
    this.sede = sede;
    this.fechaHora = fechaHora;
    this.estado = estado;

    this.validar();
  }

  validar() {
    // 1. Validamos los campos que son estrictamente obligatorios siempre
    const camposObligatorios = [
      'pacienteDni',
      'medicoMatricula',
      'sede',
      'fechaHora'
    ];

    for (const campo of camposObligatorios) {
      if (!this[campo]) {
        throw new TurnoMandatoryFieldError(campo); // Usamos el error personalizado
      }
    }

    // 2. Validación de negocio: Debe tener una especialidad O una práctica
    if (!this.especialidad && !this.practica) {
      throw new TurnoServiceRequiredError(); // Usamos el error personalizado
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