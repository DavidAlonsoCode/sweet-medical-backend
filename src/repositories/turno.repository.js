class TurnoRepository {
    constructor() {
        const now = new Date();
        const futureTime = new Date(now.getTime() + (20 * 60 * 1000)); // 20 minutos en el futuro
        this.turnos = [
            // Turno mockeado para estar 20 minutos en el futuro desde el inicio del servidor
            { id: "0", matriculaMedico: "123456", fechaHora: futureTime, estado: 'RESERVADO' }
        ];
        this.nextId = 0;
    }

    createTurno(payload) {
        return new Promise((resolve) => {
            asincronico(() => {
                const newTurno = {
                    id: String(++this.nextId),
                    ...payload,
                    estado: 'RESERVADO' // Estado inicial segun el enunciado
                };
                this.turnos.push(newTurno);
                resolve(newTurno);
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

    // Para la baja se cambie el estado a 'CANCELADO'
    // Esto permite mantener un historial, como sugiere el diagrama de clases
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
