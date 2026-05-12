import {
  MedicoMissingFieldsError,
  DisponibilidadInvalidaError,
  DisponibilidadSuperpuestaError,
  DisponibilidadNoEncontradaError,
  ServicioNoValido,
  ServicioNoEncontrado
} from "../errors/medico.errors.js";

const diasSemana = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

class Medico {
  // Recibir los datos del JSON
  constructor({
    usuario,
    matricula,
    nombre,
    especialidades = [],
    practicas = [],
    sedes = [],
    disponibilidades = [],
  }) {
    this.usuario = usuario;
    this.matricula = matricula;
    this.nombre = nombre;
    this.especialidades = especialidades;
    this.practicas = practicas;
    this.sedes = sedes;

    this.disponibilidades = [];
    if (disponibilidades && Array.isArray(disponibilidades)) {
      disponibilidades.forEach((disp) => {
        this.agregarDisponibilidad(disp.id, disp.dia, disp.inicio, disp.fin);
      });
    }

    this.validar();
  }

  //Reglas
  //----------
  validar() {
    const requiredFields = ["matricula", "usuario", "nombre"];
    const isMissingFields = requiredFields.some((field) => !this[field]);
    // some devuelve true si un elemento del array cumple la condicion, en este caso si no existe un campo requerido

    if (isMissingFields) {
      throw new MedicoMissingFieldsError(this);
    }
  }

  calcularDuracionTurno() {
    // considerar la duración de un turno, como la máxima duración de especialidad o práctica del médico.
    let maxDuracion = 0;

    if (this.especialidades && this.especialidades.length > 0) {
      const maxEspecialidad = Math.max(...this.especialidades.map(e => e.duracionMinutos || 0));
      if (maxEspecialidad > maxDuracion) maxDuracion = maxEspecialidad;
    }

    if (this.practicas && this.practicas.length > 0) {
      const maxPractica = Math.max(...this.practicas.map(p => p.duracionMinutos || 0));
      if (maxPractica > maxDuracion) maxDuracion = maxPractica;
    }

    // Si por alguna razón los arrays están vacíos o no tienen duracionMinutos, devolvemos un default
    return maxDuracion > 0 ? maxDuracion : 30;
  }

  agregarDisponibilidad(id, dia, inicio, fin) {
    // Validar franja
    if (inicio >= fin) {
      throw new DisponibilidadInvalidaError();
    }

    // Que no se superponga con otra disponibilidad
    const superpone = this.disponibilidades.some(
      (d) =>
        d.dia === dia &&
        ((inicio >= d.inicio && inicio < d.fin) ||
          (fin > d.inicio && fin <= d.fin)),
    );

    if (superpone) {
      throw new DisponibilidadSuperpuestaError();
    }

    const newId = id || `d_${Date.now()}`;
    this.disponibilidades.push({ id: newId, dia, inicio, fin });
    return newId;
  }

  modificarDisponibilidad(idDisp, dia, inicio, fin) {
    if (inicio >= fin) throw new DisponibilidadInvalidaError();

    // Filtramos la disponibilidad actual para no compararla consigo misma al buscar superposición
    const otrasDisponibilidades = this.disponibilidades.filter(d => d.id !== idDisp);

    const superpone = otrasDisponibilidades.some(
      (d) =>
        d.dia === dia &&
        ((inicio >= d.inicio && inicio < d.fin) || (fin > d.inicio && fin <= d.fin)),
    );

    if (superpone) throw new DisponibilidadSuperpuestaError();

    const index = this.disponibilidades.findIndex(d => d.id === idDisp);
    if (index === -1) throw new DisponibilidadNoEncontradaError(idDisp);

    this.disponibilidades[index] = { id: idDisp, dia, inicio, fin };
  }

  eliminarDisponibilidad(idDisp) {
    this.disponibilidades = this.disponibilidades.filter(d => d.id !== idDisp);
  }

  estaDisponible(fechaHoraInicio) {
    const diaSemana = diasSemana[fechaHoraInicio.getDay()];

    // Calculamos el fin del turno sumando la duración en milisegundos (minutos * 60000)
    const duracionMinutos = this.calcularDuracionTurno();
    const fechaHoraFin = new Date(fechaHoraInicio.getTime() + duracionMinutos * 60000);

    const horaInicioTurno = fechaHoraInicio.toTimeString().substring(0, 5); // "HH:mm"+
    const horaFinTurno = fechaHoraFin.toTimeString().substring(0, 5);       // "HH:mm"

    // Para validar alta de turno
    return this.disponibilidades.some((disp) => {
      // El turno debe iniciar igual o después de que arranca la disponibilidad
      // Y debe terminar igual o antes de que termine la disponibilidad
      return (
        disp.dia === diaSemana &&
        horaInicioTurno >= disp.inicio &&
        horaFinTurno <= disp.fin
      );
    });
  }


    agregarServicio(tipo, nombre, duracionMinutos, costo) {
        const nuevoId = Date.now();
        const nuevoServicio = { id: nuevoId, nombre, duracionMinutos, costo }; // Agregamos costo

        if (tipo === "especialidad") {
            this.especialidades.push(nuevoServicio);
        } else if (tipo === "practica") {
            this.practicas.push(nuevoServicio);
        } else {
            throw new ServicioNoValido();
        }
        return nuevoId;
    }

    modificarServicio(tipo, idServicio, nombre, duracionMinutos, costo) {
        const coleccion = tipo === "especialidad" ? this.especialidades : this.practicas;
        const index = coleccion.findIndex(s => String(s.id) === String(idServicio));

        if (index === -1) throw new ServicioNoEncontrado(idServicio);

        coleccion[index] = { id: idServicio, nombre, duracionMinutos, costo };
    }

  eliminarServicio(tipo, idServicio) {
    if (tipo === "especialidad") {
      this.especialidades = this.especialidades.filter(s => String(s.id) !== String(idServicio));
    } else if (tipo === "practica") {
      this.practicas = this.practicas.filter(s => String(s.id) !== String(idServicio));
    }
  }

}

export default Medico;
