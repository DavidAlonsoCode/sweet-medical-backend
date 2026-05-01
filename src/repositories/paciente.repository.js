class PacienteRepository {
    constructor() {
        // Datos de ejemplo para que la aplicación no arranque vacía.
        this.pacientes = [
            {
                id: "1",
                usuario: "jperez",
                dni: "35123456",
                nombre: "Juan Perez",
                obraSocial: "OSDE",
                plan: "210"
            },
            {
                id: "2",
                usuario: "mgomez",
                dni: "40987654",
                nombre: "Maria Gomez",
                obraSocial: "Swiss Medical",
                plan: "SMG20"
            }
        ];
        this.nextId = 2;
    }

    // Guarda un nuevo paciente en el array.
    createPaciente(pacienteData) {
        return new Promise((resolve) => {
            asincronico(() => {
                const newPaciente = {
                    id: String(++this.nextId),
                    ...pacienteData,
                };
                this.pacientes.push(newPaciente);
                resolve(newPaciente); // La promesa se resuelve con el paciente recién creado.
            });
        });
    }

    // Devuelve la lista completa de pacientes.
    getAllPacientes() {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.pacientes);
            });
        });
    }

    // Busca un paciente por su DNI en el array.
    getPacienteByDni(dni) {
        return new Promise((resolve) => {
            asincronico(() => {
                const foundPaciente = this.pacientes.find((p) => p.dni === dni);
                // Resuelve con el paciente encontrado o con undefined si no lo encontró.
                resolve(foundPaciente);
            });
        });
    }

    // Actualiza los datos de un paciente en el array.
    updatePacienteByDni(dni, pacienteUpdateData) {
        return new Promise((resolve) => {
            asincronico(() => {
                const pacienteIndex = this.pacientes.findIndex((p) => p.dni === dni);

                if (pacienteIndex === -1) {
                    // Si no lo encuentra, resuelve con null. El servicio se encarga de este caso.
                    return resolve(null);
                }

                // Combina los datos viejos con los nuevos para actualizar.
                this.pacientes[pacienteIndex] = {
                    ...this.pacientes[pacienteIndex],
                    ...pacienteUpdateData,
                };

                resolve(this.pacientes[pacienteIndex]);
            });
        });
    }

    // Elimina un paciente del array.
    deletePacienteByDni(dni) {
        return new Promise((resolve) => {
            asincronico(() => {
                const pacienteIndex = this.pacientes.findIndex((p) => p.dni === dni);

                if (pacienteIndex === -1) {
                    return resolve(null);
                }

                // splice elimina el elemento y devuelve un array con lo que eliminó.
                const deletedPaciente = this.pacientes.splice(pacienteIndex, 1)[0];
                resolve(deletedPaciente);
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

export default PacienteRepository;