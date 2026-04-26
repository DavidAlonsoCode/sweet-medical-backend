import { z } from 'zod';
import { MedicoNoDisponibleError, TurnoCancelationTimeError, TurnoNotFoundError, TurnoValidationError } from '../errors/turno.errors.js'; // Se eliminó TurnoMissingFieldsError ya que Zod lo maneja
import TurnoRepository from '../repositories/turno.repository.js';
import MedicoService from './medico.service.js';

class TurnoService {
    constructor({
        turnoRepository = TurnoRepository.instance(),
        medicoService = MedicoService.instance()
    } = {}) {
        this.turnoRepository = turnoRepository;
        this.medicoService = medicoService;
    }

    // Define el esquema de Zod para la creación de un turno
    static createTurnoSchema = z.object({
        matriculaMedico: z.string().min(1, "La matrícula del médico es obligatoria."), // Validación de matrícula
        fecha: z.string().regex(/^\d{2}-\d{2}-\d{4}$/, "El formato de la fecha debe ser DD-MM-AAAA."), // Formato de fecha
        hora: z.string().regex(/^\d{2}:\d{2}$/, "El formato de la hora debe ser HH:MM."), // Formato de hora
    }).superRefine((data, ctx) => {
        // Parsear DD-MM-AAAA a un objeto Date
        const parseDateDDMMYYYY = (dateString) => {
            const [day, month, year] = dateString.split('-').map(Number);
            // El mes en el constructor de Date es 0-indexed (Enero es 0, Diciembre es 11)
            return new Date(year, month - 1, day);
        };

        const inputDateOnly = parseDateDDMMYYYY(data.fecha);
        inputDateOnly.setHours(0, 0, 0, 0); // Resetear la hora para comparar solo la fecha

        // Validar que la fecha no sea anterior a hoy (solo el día)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (inputDateOnly < today) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "La fecha del turno no puede ser anterior al día actual.",
                path: ['fecha'], // Asociar el error al campo 'fecha'
            });
        } else {
            // Validar que la fecha y hora combinadas no sean anteriores al momento actual
            const [day, month, year] = data.fecha.split('-').map(Number);
            const [hours, minutes] = data.hora.split(':').map(Number);
            const fechaHoraTurno = new Date(year, month - 1, day, hours, minutes);
    
            if (fechaHoraTurno <= new Date()) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "La hora del turno no puede ser anterior al momento actual.",
                    path: ['hora'], // Asociar el error al campo 'hora'
                });
            }
        }
    });

    createTurno(turnoData) {
        // 1. Validar el turnoData usando Zod
        try {
            TurnoService.createTurnoSchema.parse(turnoData);
        } catch (error) {
            return Promise.reject(new TurnoValidationError(error.issues));
        }
        const { matriculaMedico, fecha, hora } = turnoData;
        
        // Ajustar la construcción de fechaHoraTurno para el formato DD-MM-AAAA
        const [day, month, year] = fecha.split('-').map(Number);
        const [hours, minutes] = hora.split(':').map(Number);
        const fechaHoraTurno = new Date(year, month - 1, day, hours, minutes);

        // 2. Buscar al médico por su matrícula
        return this.medicoService.getMedicoByMatricula(matriculaMedico)
            .then(medico => { 
                
                // 3. Validar la disponibilidad del médico pasándole la fecha completa
                if (!medico.estaDisponible(fechaHoraTurno)) {
                    throw new MedicoNoDisponibleError(matriculaMedico, fechaHoraTurno.toLocaleString());
                }

                // 4. Si todas las validaciones son exitosas, creamos el turno
                const turnoDataToStore = {
                    matriculaMedico: matriculaMedico,
                    fechaHora: fechaHoraTurno,
                };
                return this.turnoRepository.createTurno(turnoDataToStore);
            })
            .then(turnoCreado => turnoCreado.id); // Devolvemos el ID del turno creado
    }

    getTurnos() {
        return this.turnoRepository.getAllTurnos();
    }

    getTurnoById(id) {
        return this.turnoRepository.getTurnoById(id)
            .then(turno => {
                if (!turno) throw new TurnoNotFoundError(id);
                return turno;
            });
    }

    cancelTurno(id) {
        return this.turnoRepository.getTurnoById(id)
            .then(turno => {
                if (!turno) {
                    throw new TurnoNotFoundError(id);
                }

                // Validar que el turno no esté ya cancelado
                if (turno.estado === 'CANCELADO') {
                    return Promise.resolve(turno.id); // Ya estaba cancelado, no hacemos nada más
                }

                // Validar la regla de negocio: "debería poder hacerse solo una hora antes"
                const now = new Date();
                const fechaHoraTurno = turno.fechaHora; // Ya es un objeto Date
                const diffMs = fechaHoraTurno.getTime() - now.getTime();
                const diffMinutes = Math.ceil(diffMs / (1000 * 60));

                if (diffMinutes <= 60) { // Si faltan 60 minutos o menos
                    throw new TurnoCancelationTimeError(id, diffMinutes);
                }
                return this.turnoRepository.deleteTurnoById(id)
                    .then(canceledTurno => canceledTurno.id);
            });
    }

    /*
    getTurnosByMedicoMatricula(matriculaMedico) {
        return this.turnoRepository.getTurnosByMedicoMatricula(matriculaMedico);
    }*/

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default TurnoService;
