class TurnoRepository {
  constructor() {
    const now = new Date();
    const futureTime = new Date(now.getTime() + 20 * 60 * 1000); // Turno mockeado para estar 20 minutos en el futuro
    const pastTime = new Date(now.getTime() - 20 * 60 * 1000);
    this.turnos = [
      {
        id: "0",
        pacienteDni: "41222444",
        medicoMatricula: "123456",
        fechaHora: pastTime,
        estado: "RESERVADO",
      },
      {
        id: "1",
        pacienteDni: "11222333",
        medicoMatricula: "123456",
        fechaHora: futureTime,
        estado: "RESERVADO",
      }
    ];
    this.nextId = 0;
  }

  createTurno(turnoData) {
    return new Promise((resolve) => {
      asincronico(() => {
        const newTurno = {
          id: String(++this.nextId),
          ...turnoData,
          estado: "RESERVADO",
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
        const foundTurno = this.turnos.find((turno) => turno.id === id);
        resolve(foundTurno);
      });
    });
  }

  deleteTurnoById(id) {
    return new Promise((resolve) => {
      asincronico(() => {
        const turnoIndex = this.turnos.findIndex((turno) => turno.id === id);

        if (turnoIndex === -1) {
          return resolve(null);
        }

        this.turnos[turnoIndex].estado = "CANCELADO";
        resolve(this.turnos[turnoIndex]);
      });
    });
  }

  //principalmente para actualizar el estado
  updateTurnoById(id, turnoUpdateData) {
    return new Promise((resolve) => {
      asincronico(() => {
        const turnoIndex = this.turnos.findIndex((turno) => turno.id === id);

        if (turnoIndex === -1) {
          return resolve(null);
        }

        // Actualizamos combinando lo que ya existe con los nuevos datos
        this.turnos[turnoIndex] = {
          ...this.turnos[turnoIndex],
          ...turnoUpdateData,
        };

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
