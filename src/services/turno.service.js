import TurnoRepository from '../repositories/turno.repository.js';
import MedicoService from './medico.service.js';
import medicoAvailable from "../validators/medicoAvailable.js";
import { turnoExists } from "../validators/turnoExists.js";
import { verifyCancelTime } from "../validators/turnoVerifyCancelTime.js";
import { medicoHasTurno } from "../validators/medicoHasTurno.js";

class TurnoService {
    constructor({
        turnoRepository = TurnoRepository.instance(),
        medicoService = MedicoService.instance()
    } = {}) {
        this.turnoRepository = turnoRepository;
        this.medicoService = medicoService;
    }

    createTurno(turnoData) {
        // Se supone que si la req llego hasta aca es porque turnoData es valido (se verifico con un middleware)
        const { matriculaMedico, fecha, hora } = turnoData;
        
        // Ajustar la construcción de fechaHoraTurno para el formato DD-MM-AAAA
        const [day, month, year] = fecha.split('-').map(Number);
        const [hours, minutes] = hora.split(':').map(Number);
        const fechaHoraTurno = new Date(year, month - 1, day, hours, minutes);

        // 2. Buscar al médico por su matrícula
        return this.medicoService.getMedicoByMatricula(matriculaMedico)
            .then(medico => medicoAvailable(medico, fechaHoraTurno)) // valida si el medico esta disponible
            .then(() => this.turnoRepository.getTurnosByMedicoMatricula(matriculaMedico))
            .then(turnosMedico => medicoHasTurno(turnosMedico, fechaHoraTurno)) // valida si el medico ya tiene un turno en esa fecha y hora
            .then(() => {
                // Si todas las validaciones son exitosas, creamos el turno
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
            .then(turno => turnoExists(turno, id))
    }

    cancelTurno(id) {
        return this.turnoRepository.getTurnoById(id)
            .then(turno => turnoExists(turno, id))
            .then(turno => {
                // Validar que el turno no esté ya cancelado
                if (turno.estado === 'CANCELADO') {
                    return Promise.resolve(turno.id); // Ya estaba cancelado, no hacemos nada más
                }
                verifyCancelTime(turno, id) // verifica que se pueda cancelar todavia
                return this.turnoRepository.deleteTurnoById(id)
            })
            .then(canceledTurno => canceledTurno.id);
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
