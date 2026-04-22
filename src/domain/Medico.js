import {
    MedicoMissingFieldsError,
    DisponibilidadInvalidaError,
    DisponibilidadSuperpuestaError
} from '../errors/medico.errors.js';

class Medico {
    // Recibir los datos del JSON
    constructor({ usuario, matricula, nombre, especialidades = [], practicas = [], sedes = [], disponibilidades = [] }) {
        this.usuario = usuario;
        this.matricula = matricula;
        this.nombre = nombre;
        this.especialidades = especialidades;
        this.practicas = practicas;
        this.sedes = sedes;

        this.disponibilidades = [];
        // Verificamos que exista y que sea efectivamente un array
        if (disponibilidades && Array.isArray(disponibilidades)) {
            // Recorremos cada franja horaria que vino en el payload
            disponibilidades.forEach(disp => {
                this.agregarDisponibilidad(disp.dia, disp.inicio, disp.fin);
            });
        }

        this.validar();
    }

    //Reglas
    //----------
    validar() {
        const requiredFields = ['matricula', 'usuario', 'nombre'];
        const isMissingFields = requiredFields.some(field => !this[field]);
        // some devuelve true si un elemento del array cumple la condicion, en este caso si no existe un campo requerido

        if (isMissingFields) {
            throw new MedicoMissingFieldsError(this);
        }
    }

    agregarDisponibilidad(dia, inicio, fin) {
        // Validar franja
        if (inicio >= fin) {
            throw new DisponibilidadInvalidaError();
        }

        // Que no se superponga con otra disponibilidad
        const superpone = this.disponibilidades.some(d =>
            d.dia === dia && ((inicio >= d.inicio && inicio < d.fin) || (fin > d.inicio && fin <= d.fin))
        );

        if (superpone) {
            throw new DisponibilidadSuperpuestaError();
        }

        this.disponibilidades.push({ dia, inicio, fin });
    }

    estaDisponible(dia, horaConsultada) {
        // Para validar alta de turno
        return this.disponibilidades.some(disp => {
            return disp.dia === dia && horaConsultada >= disp.inicio && horaConsultada < disp.fin;
        });
    }
}

export default Medico;