import fs from 'fs/promises';

class MedicoRepository {

    constructor() {
        this.medicos = [
            {
                "id": "1",
                "usuario": "fscarpa",
                "matricula": "77001234",
                "name": "Fede Scarpa",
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
                "name": "Leo Cesario",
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
        this.nextId = 3;
    }

    getAllMedicos() {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.medicos);
            });
        })
    }

    /*
    getMedicoByCode(code) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                resolve(this.medicos.find(medico => medico.code === code));
            });
        });
    }

    createMedico(payload) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                const newMedico = {
                    id: this.nextId++,
                    code: payload.code,
                    name: payload.name,
                    mail: payload.mail
                };
                this.medicos.push(newMedico);
                resolve(newMedico);
            });
        });
    }

    updateMedicoByCode(code, payload) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                const userIndex = this.medicos.findIndex(medico => medico.code === code);

                if (userIndex === -1) {
                    resolve(null);
                } else {
                    if (payload.name) {
                        this.medicos[userIndex].name = payload.name;
                    }

                    if (payload.mail) {
                        this.medicos[userIndex].mail = payload.mail;
                    }

                    resolve(this.medicos[userIndex]);
                }
            });
        });
    }

    deleteMedicoByCode(code) {
        return new Promise((resolve, reject) => {
            asincronico(() => {
                const userIndex = this.medicos.findIndex(medico => medico.code === code);

                if (userIndex === -1) {
                    resolve(null);
                } else {
                    resolve(this.medicos.splice(userIndex, 1)[0]);
                }
            });
        });
    }
    */

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

function asincronico(callback) {
    setTimeout(callback, 500);
}

export default MedicoRepository;