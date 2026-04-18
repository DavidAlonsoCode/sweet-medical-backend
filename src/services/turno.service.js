import TurnoRepository from '../repositories/turno.repository.js';
import MedicoRepository from '../repositories/medico.repository.js';

class TurnoService {

    constructor({
        turnoRepository = TurnoRepository.instance(),
        medicoRepository = MedicoRepository.instance()
    } = {}) {
        this.turnoRepository = turnoRepository,
        this.medicoRepository = medicoRepository;
    }

    //Creo turno
    //Nota: como minimo necesito al medico para asignarle el turno y una fecha disppo
    createTurno(payload) {
        const requiredFields = ['medicoId', 'fecha'];
        const isMissingFields = requiredFields.some(field => !payload[field]);

        if (isMissingFields) {
            return Promise.reject(new Error("Faltan campos requeridos"));
        }

        //busco medico
        return this.medicoRepository.getAllMedicos()
            .then(medicos => {

                const medico = medicos.find(m => m.id === payload.medicoId);

                if(!medico){
                    return Promise.reject(new Error("No se encontro el medico"));
                }
                
                //la fecha que asigne linea 17
                const fechaTurno = new Date(payload.fecha);
                const dia = this.getDiaSemana(fechaTurno);
                const hora = fechaTurno.toTimeString().slice(0,5);

                const disponible = medico.disponibilidades.some(d =>
                    d.dia == dia &&
                    hora >= d.inicio &&
                    hora <= d.fin
                );

                if (!disponible) {
                    return Promise.reject(new Error("No hay turnos disponibles"));
                }

                return this.turnoRepository.createTurno({
                    medicoId: payload.medicoId,
                    fecha: payload.fecha,
                    estado: "PENDIENTE"
                });
            })
            .then(turno => turno.id);
    }

    getTurnos() {
        return this.turnoRepository.getAllTurnos(); 
    }

    getTurnoById(id) {
        return this.turnoRepository.getTurnoById(id)
            .then(turno => {
                if (!turno) {
                    return Promise.reject(new Error("Turno no encontrado"));
                }
                return turno;
            });
    }

    deleteTurno(id) {
        return this.turnoRepository.getTurnoById(id)
            .then(turno =>{

                if (!turno){
                    return Promise.reject (new Error("Turno no encontrado"));
                }

                const ahora = new Date();
                const fechaTurno = new Date(turno.fecha);

                const diferenciaHoras = (fechaTurno - ahora) / (1000 * 60 * 60);
                

                if (diferenciaHoras < 1) {
                    return Promise.reject(new Error("Solo se puede cancelar con 1 hora de anticipacion"));
                }
                
                return this.turnoRepository.deleteTurnoById(id);
            });
    }

    getDiaSemana(fecha) {
        const dias = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
        return dias[fecha.getDay()];
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

}

export default TurnoService;