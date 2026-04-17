import fs from 'fs/promises';

class TurnoRepository {

    constructor() {
        this.turnos = [];
        this.nextID = 0;
    }

    //C.reate
    createTurno(payload) {
        return new Promise((resolve) => {
            asincronico(() => {
                const newTurno = {
                    id: String(++this.nextId),
                    estado: "PENDIENTE",
                    ...payload
                };

                this.turnos.push(newTurno);
                resolve(newTurno);
            });
        });
    }

    //R.ead
    getAllTurnos() {
        return new Promise((resolve) => { //devuelve una promesa porque el then la atrapa
            asincronico(() => {
                resolve(this.turnos);
            });
        });
    }

    getTurnoById(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const foundTurno = this.turnos.find(t => t.id === id);
                resolve(foundTurno);
            });
        });
    }

    //U.pdate TODO
    //d. Necesarios, quiere decir que tengan sentido, no hace falta modelar absolutamente todos los endpoints si no tiene sentido.

    //D.elete

    deleteTurnoByID(id) {
        return new Promise((resolve) => {
            asincronico(() => {
                const turnoIndex = this.turnos.findIndex(turno => turno.id === id);

                if (turnoIndex === -1) {
                    return resolve(null);
                }

                const deletedTurno = this.turnos.splice(turnoIndex, 1)[0];
                resolve(deletedTurno);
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











    