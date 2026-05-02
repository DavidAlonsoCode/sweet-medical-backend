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
            },
            {
                id: "3",
                usuario: "lmartinez",
                dni: "38765432",
                nombre: "Lucas Martinez",
                obraSocial: "Galeno",
                plan: "220"
            },
            {
                id: "4",
                usuario: "srodriguez",
                dni: "42111222",
                nombre: "Sofia Rodriguez",
                obraSocial: "Sancor Salud",
                plan: "1000B"
            },
            {
                id: "5",
                usuario: "msilva",
                dni: "31555666",
                nombre: "Matias Silva",
                obraSocial: "OSDE",
                plan: "310"
            },
            {
                id: "6",
                usuario: "ctorres",
                dni: "39888999",
                nombre: "Camila Torres",
                obraSocial: "Medife",
                plan: "Plata"
            },
            {
                id: "7",
                usuario: "fnavarro",
                dni: "28444555",
                nombre: "Facundo Navarro",
                obraSocial: "OSECAC",
                plan: "Basico"
            },
            {
                id: "8",
                usuario: "vcastillo",
                dni: "41234567",
                nombre: "Valentina Castillo",
                obraSocial: "Swiss Medical",
                plan: "SMG30"
            },
            {
                id: "9",
                usuario: "jromero",
                dni: "33666777",
                nombre: "Joaquin Romero",
                obraSocial: "Galeno",
                plan: "330"
            },
            {
                id: "10",
                usuario: "mfernandez",
                dni: "45999000",
                nombre: "Martina Fernandez",
                obraSocial: "OSDE",
                plan: "410"
            },
            {
                id: "11",
                usuario: "drojas",
                dni: "29123888",
                nombre: "Diego Rojas",
                obraSocial: "IOMA",
                plan: "Obligatorio"
            },
            {
                id: "12",
                usuario: "lalonso",
                dni: "37456123",
                nombre: "Lucia Alonso",
                obraSocial: "Sancor Salud",
                plan: "3000"
            }
        ];

        this.nextId = 12;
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
    getAllPacientes(page, limit) {
        return new Promise((resolve) => {
            asincronico(() => {
                // Pasaje de pagina a indice del array (de pacientes)
                const startIndex = (page - 1) * limit;
                const endIndex = page * limit;

                // Recortamos el array original
                const pacientesPaginados = this.pacientes.slice(startIndex, endIndex);

                // Devolvemos un objeto armado con los datos y la info de la página
                resolve({
                    data: pacientesPaginados,
                    meta: {
                        totalItems: this.pacientes.length,
                        itemsPerPage: limit,
                        currentPage: page,
                        totalPages: Math.ceil(this.pacientes.length / limit) // Redondea para arriba
                    }
                });
            });
        });
    }
    // CUANDO NO HABIA PAGINACION
    /*
    getAllPacientes() {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.pacientes);
            });
        });
    }
    */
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