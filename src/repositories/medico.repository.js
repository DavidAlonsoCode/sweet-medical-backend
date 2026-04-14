import fs from 'fs/promises';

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
            }
        ];
        this.nextId = 2;
    }


    // C.reate
    createMedico(payload) {
        return new Promise((resolve) => {
            asincronico(() => {
                const newMedico = {
                    id: String(this.nextId++),
                    ...payload
                };

                this.medicos.push(newMedico);
                resolve(newMedico); // Resolve the promise with the newly created doctor
            });
        });
    }

    // R.ead
    getAllMedicos() {
        return new Promise((resolve) => {
            asincronico(() => {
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
                    ...this.medicos[medicoIndex],
                    ...payload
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