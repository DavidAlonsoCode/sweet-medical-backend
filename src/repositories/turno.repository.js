class TurnoRepository {
  constructor() {
    const now = new Date();

    // Turnos mockeados
    this.turnos = [
      {
        id: "0",
        pacienteDni: "35123456",
        medicoMatricula: "77001234",
        // Data denormalizada (copiada del médico/sede al momento de crear)
        especialidad: "Cardiología",
        practica: "Electrocardiograma",
        sede: "Sanatorio Finochietto",
        fechaHora: new Date(now.getTime() - 1000 * 60 * 60 * 24), // Ayer
        estado: "RESERVADO",
      },
      {
        id: "1",
        pacienteDni: "44555666",
        medicoMatricula: "77001237",
        especialidad: "Pediatría",
        practica: "Control Niño Sano",
        sede: "Hospital Italiano",
        fechaHora: new Date(now.getTime() + 1000 * 60 * 60 * 24), // Mañana
        estado: "RESERVADO",
      }
    ];
    this.nextId = 1;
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

  getAllTurnos(filtros = {}, page = 1, limit = 10) {
    return new Promise((resolve) => {
      asincronico(() => {
        let resultados = this.turnos;

        // Filtro Medico (matricula)
        if (filtros.medicoMatricula) {
          resultados = resultados.filter(t => t.medicoMatricula === filtros.medicoMatricula);
        }

        // Filtro Paciente (dni)
        if (filtros.pacienteDni) {
          resultados = resultados.filter(t => t.pacienteDni === filtros.pacienteDni);
        }

        // Filtro Especialidad (str) - Comparamos contra el string denormalizado
        if (filtros.especialidad) {
          resultados = resultados.filter(t =>
            t.especialidad?.toLowerCase().includes(filtros.especialidad.toLowerCase())
          );
        }

        // Filtro Práctica (str)
        if (filtros.practica) {
          resultados = resultados.filter(t =>
            t.practica?.toLowerCase().includes(filtros.practica.toLowerCase())
          );
        }

        // Filtro Sede (str)
        if (filtros.sede) {
          resultados = resultados.filter(t =>
            t.sede?.toLowerCase().includes(filtros.sede.toLowerCase())
          );
        }

        // Filtro Rango de Fechas
        if (filtros.fechaDesde || filtros.fechaHasta) {
          resultados = resultados.filter(t => {
            const fechaTurno = t.fechaHora.getTime();
            let pasaDesde = true;
            let pasaHasta = true;

            if (filtros.fechaDesde) {
              pasaDesde = fechaTurno >= new Date(filtros.fechaDesde).getTime();
            }
            if (filtros.fechaHasta) {
              // Para que sea inclusivo hasta el final del día, podrías ajustar la hora aquí
              pasaHasta = fechaTurno <= new Date(filtros.fechaHasta).getTime();
            }
            return pasaDesde && pasaHasta;
          });
        }

        // Filtro Histórico / Estado
        // Si NO piden el histórico explícitamente, por defecto mostramos solo los RESERVADOS.
          if (!filtros.historico || filtros.historico === 'false') {
              resultados = resultados.filter(t => t.estado === "RESERVADO");
          }

        resolve(resultados);
        // --- Lógica de Paginación ---
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        const turnosPaginados = resultados.slice(startIndex, endIndex);

        resolve({
            data: turnosPaginados,
            meta: {
                totalItems: resultados.length,
                itemsPerPage: limit,
                currentPage: page,
                totalPages: Math.ceil(resultados.length / limit)
            }
        });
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
