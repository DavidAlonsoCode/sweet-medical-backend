class MedicoRepository {
  constructor() {
    this.medicos = [
      {
        id: "1",
        usuario: "fscarpa",
        matricula: "77001234",
        nombre: "Fede Scarpa",
        especialidades: [
          { id: 1, nombre: "Cardiología", duracionMinutos: 40, costo: 15000 },
          { id: 2, nombre: "Medicina Interna", duracionMinutos: 40, costo: 12000 },
        ],
        practicas: [
          { id: 101, nombre: "Electrocardiograma", duracionMinutos: 40, costo: 5000 },
          { id: 102, nombre: "Ergometría", duracionMinutos: 40, costo: 25000 },
        ],
        sedes: [
          { id: "S1", nombre: "Sanatorio Finochietto", barrio: "Balvanera" },
        ],
        disponibilidades: [
          { id: "d1", dia: "Lunes", inicio: "09:00", fin: "13:00" },
          { id: "d2", dia: "Miércoles", inicio: "14:00", fin: "18:00" },
        ],
      },
      {
        id: "2",
        usuario: "lcesario",
        matricula: "77001237",
        nombre: "Leo Cesario",
        especialidades: [{ id: 3, nombre: "Pediatría", duracionMinutos: 40, costo: 5000 }],
        practicas: [
          { id: 201, nombre: "Control Niño Sano", duracionMinutos: 40, costo: 3000 },
          { id: 202, nombre: "Apto Físico Escolar", duracionMinutos: 40, costo: 8000 },
        ],
        sedes: [
          { id: "S2", nombre: "Hospital Italiano", barrio: "Almagro" },
          { id: "S3", nombre: "Centro Diagnóstico Rossi", barrio: "Belgrano" },
        ],
        disponibilidades: [
          { id: "d1", dia: "Martes", inicio: "10:00", fin: "16:00" },
          { id: "d2", dia: "Jueves", inicio: "10:00", fin: "14:00" },
        ],
      },
    ];
    this.nextId = 2;
  }

  // C.reate
  createMedico(medicoData) {
    return new Promise((resolve) => {
      asincronico(() => {
        const newMedico = {
          id: String(++this.nextId),
          ...medicoData,
        };

        this.medicos.push(newMedico);
        resolve(newMedico);
      });
    });
  }

  /* Todas estos metodos tienen "asincronico", funcion definida al final, a la cual se le pasa la arrow function por
   * parametro, la cual luego es pasada como primer argumento de setTimeout... Y setTimeout la ejecuta luego de
   * 500 milisegundos, simulando la latencia con la base de datos
   */
  // R.ead
  getAllMedicos(filtros = {}, page = 1, limit = 10) {
    return new Promise((resolve) => {
      asincronico(() => {
        // Partimos de todos los medicos de la base
        let resultados = this.medicos;

        // Si el objeto filtros tiene la propiedad 'especialidades', filtramos
        if (filtros.especialidades) {
          resultados = resultados.filter((medico) => {
            // Buscamos si ALGUNA (.some) de sus especialidades coincide con la buscada.
            // Usamos toLowerCase() para que no sea sensible a mayus/min
            return medico.especialidades && medico.especialidades.some(
              (esp) => esp.nombre.toLowerCase() === filtros.especialidades.toLowerCase()
            );
          });
        }

        // Si el objeto filtros tiene la propiedad 'practicas', filtramos
        if (filtros.practicas) {
          resultados = resultados.filter((medico) => {
            return medico.practicas && medico.practicas.some(
              (prac) => prac.nombre.toLowerCase() === filtros.practicas.toLowerCase()
            );
          });
        }

        // --- Lógica de Paginación ---
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        const medicosPaginados = resultados.slice(startIndex, endIndex);

        resolve({
            data: medicosPaginados,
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

  getMedicoByMatricula(matricula) {
    return new Promise((resolve) => {
      asincronico(() => {
        const foundMedico = this.medicos.find(
          (medico) => medico.matricula === matricula,
        );
        resolve(foundMedico);
      });
    });
  }

  // U.pdate
  updateMedicoByMatricula(matricula, medicoUpdateData) {
    return new Promise((resolve) => {
      asincronico(() => {
        const medicoIndex = this.medicos.findIndex(
          (medico) => medico.matricula === matricula,
        );

        if (medicoIndex === -1) {
          return resolve(null);
        }

        this.medicos[medicoIndex] = {
          ...this.medicos[medicoIndex],
          ...medicoUpdateData,
        };

        resolve(this.medicos[medicoIndex]);
      });
    });
  }

  // D.elete
  deleteMedicoByMatricula(matricula) {
    return new Promise((resolve) => {
      asincronico(() => {
        const medicoIndex = this.medicos.findIndex(
          (medico) => medico.matricula === matricula,
        );

        if (medicoIndex === -1) {
          return resolve(null);
        }

        const deletedMedico = this.medicos.splice(medicoIndex, 1)[0];
        resolve(deletedMedico);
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

export default MedicoRepository;
