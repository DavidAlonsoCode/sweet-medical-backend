class Turno {
  constructor({
    pacienteDni,
    medicoMatricula,
    fecha,
    hora,
    estado = "PENDIENTE"
  }) {
    this.pacienteDni = pacienteDni;
    this.medicoMatricula = medicoMatricula;
    this.fecha = fecha;
    this.hora = hora;
    this.estado = estado;

    this.validar();
  }

  validar() {
    if (!this.pacienteDni || !this.medicoMatricula || !this.fecha || !this.hora) {
      throw new Error("Faltan datos obligatorios para crear el turno");
    }
  }
}

export default Turno;