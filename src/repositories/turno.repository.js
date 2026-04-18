class TurnoRepository {
    constructor() {
        const now = new Date();
        const futureTime = new Date(now.getTime() + (20 * 60 * 1000)); // Turno mockeado para estar 20 minutos en el futuro
        this.turnos = [
            { id: "0", matriculaMedico: "123456", fechaHora: futureTime, estado: 'RESERVADO' } // Turno mockeado
        ];
        this.nextId = 0; // Se inicializa en 0 para que al usar ++this.nextId el próximo sea "1"
    }

    createTurno(payload) {
        return new Promise((resolve) => {
            asincronico(() => {
                const newTurno = {
                    id: String(++this.nextId),
                    ...payload, // Incluye matriculaMedico y fechaHora del payload
                    estado: 'RESERVADO' // Estado inicial segun el enunciado
                };
                this.turnos.push(newTurno);
                resolve(newTurno);
            });
        });
    }


    getAllTurnos() {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.turnos);
            });
        });
    }

    getTurnoById(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const foundTurno = this.turnos.find(turno => turno.id === id);
                resolve(foundTurno);
            });
        });
    }

    getTurnosByMedicoMatricula(matriculaMedico) {
        return new Promise((resolve) => {
            asincronico(() => {
                const medicosTurnos = this.turnos.filter(turno => turno.matriculaMedico === matriculaMedico);
                resolve(medicosTurnos);
            });
        });
    }

    // Para la baja, se cambia el estado a 'CANCELADO' (más robusto que eliminar para mantener un historial)
    cancelTurno(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const turnoIndex = this.turnos.findIndex(turno => turno.id === id);

                if (turnoIndex === -1) {
                    return resolve(null); // No encontrado
                }

                this.turnos[turnoIndex].estado = 'CANCELADO';
                resolve(this.turnos[turnoIndex]);
            });
        });
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

function asincronico(callback) {
    setTimeout(callback, 500);
}

export default TurnoRepository;
