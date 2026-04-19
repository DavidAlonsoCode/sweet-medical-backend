
class MedicoRepository {

    constructor() {
        this.medicos = [
            {
                "id": "1",
                "usuario": "fscarpa",
                "matricula": "77001234",
                "nombre": "Fede Scarpa",
                "especialidades": [
                    { "id": 1, "nombre": "Cardiología" },
                    { "id": 2, "nombre": "Medicina Interna" }
                ],
                "practicas": [
                    { "id": 101, "nombre": "Electrocardiograma" },
                    { "id": 102, "nombre": "Ergometría" }
                ],
                "sedes": [
                    { "id": "S1", "nombre": "Sanatorio Finochietto", "barrio": "Balvanera" }
                ],
                "disponibilidades": [
                    { "dia": "Lunes", "inicio": "09:00", "fin": "13:00" },
                    { "dia": "Miércoles", "inicio": "14:00", "fin": "18:00" }
                ]
            },
            {
                "id": "2",
                "usuario": "lcesario",
                "matricula": "77001237",
                "nombre": "Leo Cesario",
                "especialidades": [
                    { "id": 3, "nombre": "Pediatría" }
                ],
                "practicas": [
                    { "id": 201, "nombre": "Control Niño Sano" },
                    { "id": 202, "nombre": "Apto Físico Escolar" }
                ],
                "sedes": [
                    { "id": "S2", "nombre": "Hospital Italiano", "barrio": "Almagro" },
                    { "id": "S3", "nombre": "Centro Diagnóstico Rossi", "barrio": "Belgrano" }
                ],
                "disponibilidades": [
                    { "dia": "Martes", "inicio": "10:00", "fin": "16:00" },
                    { "dia": "Jueves", "inicio": "10:00", "fin": "14:00" }
                ]
            },
            {
                "id": "3",
                "usuario": "mfernandez",
                "matricula": "123456",
                "nombre": "Mateo Fernandez",
                "especialidades": [
                    { "id": 4, "nombre": "Oftalmologia" },
                    { "id": 5, "nombre": "Otorrinolaringología" }
                ],
                "practicas": [],
                "sedes": [
                    { "id": "S2", "nombre": "Hospital Italiano", "barrio": "Almagro" },
                ],
                "disponibilidades": [
                    { "dia": "Lunes", "inicio": "09:00", "fin": "18:00" },
                    { "dia": "Martes", "inicio": "10:00", "fin": "14:00" },
                    { "dia": "Viernes", "inicio": "10:00", "fin": "14:00" }
                ]
            }

        ];
        this.nextId = 3;
    }


    // C.reate
    createMedico(payload) {
        return new Promise((resolve) => {
            asincronico(() => {
                const newMedico = {
                    id: String(++this.nextId),
                    ...payload
                };

                this.medicos.push(newMedico);
                resolve(newMedico); // Resolve the promise with the newly created doctor
            });
        });
    }

    /* Todas estos metodos tienen "asincronico", funcion definida al final, a la cual se le pasa la arrow function por
     * parametro, la cual luego es pasada como primer argumento de setTimeout... Y setTimeout la ejecuta luego de
     * 500 milisegundos, simulando la latencia con la base de datos
     */
    // R.ead
    getAllMedicos() { //aca está la verdadera logica para obtener los medicos
        return new Promise((resolve) => { //devuelve una promesa porque el then la atrapa
            asincronico(() => { //falta el caso de reject en todas las funciones
                resolve(this.medicos);
            });
        });
    }

    getMedicoByMatricula(matricula) {
        return new Promise((resolve) => {
            asincronico(() => {
                const foundMedico = this.medicos.find(medico => medico.matricula === matricula);
                resolve(foundMedico); // Resolves with the object, or undefined if not found
            });
        });
    }

    // U.pdate
    updateMedicoByMatricula(matricula, payload) {
        return new Promise((resolve) => {
            asincronico(() => {
                const medicoIndex = this.medicos.findIndex(medico => medico.matricula === matricula);

                if (medicoIndex === -1) {
                    return resolve(null); // Resolve with null so the Service knows it wasn't found
                }

                this.medicos[medicoIndex] = {
                    ...this.medicos[medicoIndex], // Primero, toma todas las propiedades (claves y valores) del médico original y las "esparce" dentro de un nuevo objeto vacío.
                    ...payload
                    /* Luego, toma todas las propiedades del objeto payload (los datos nuevos) y las
                    esparce en ese mismo objeto (sobreescribe los valores de las mismas claves, si no existen las añade).
                    */
                };

                resolve(this.medicos[medicoIndex]);
            });
        });
    }

    // D.elete
    deleteMedicoByMatricula(matricula) {
        return new Promise((resolve) => {
            asincronico(() => {
                const medicoIndex = this.medicos.findIndex(medico => medico.matricula === matricula);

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