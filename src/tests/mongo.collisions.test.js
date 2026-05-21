import { jest } from "@jest/globals";
import request from "supertest";
import mongoose from "mongoose";
import app from "../app.js";
import { connectTestDB, clearTestDB, closeTestDB } from "./setup-p.js";

import PacienteModel from "../models/paciente.model.js";
import MedicoModel from "../models/medico.model.js";
import TurnoModel from "../models/turno.model.js";
import EspecialidadModel from "../models/especialidad.model.js";
import SedeModel from "../models/sede.model.js";

jest.setTimeout(60000); // Damos buen margen por la carga masiva

describe("Pruebas de Estrés y Colisiones en MongoDB", () => {
    beforeAll(async () => {
        await connectTestDB();
    });

    afterEach(async () => {
        await clearTestDB();
    });

    afterAll(async () => {
        await closeTestDB();
    });

    describe("Bloque A: Violación de Índices Únicos Estrictos", () => {
        test("1. Debería explotar (Error 11000) si dos procesos insertan la misma matrícula", async () => {
            const medicoPayload = {
                usuario: "dr_choque",
                matricula: "MN9999",
                nombre: "Dr. Choque"
            };

            // Insertamos el primero exitosamente
            await MedicoModel.create(medicoPayload);

            // Intentamos forzar la inserción directa a nivel Mongoose del mismo documento
            let errorAtrapado = null;
            try {
                await MedicoModel.create(medicoPayload);
            } catch (error) {
                errorAtrapado = error;
            }

            expect(errorAtrapado).not.toBeNull();
            // 11000 es el código de MongoDB para "Duplicate Key"
            expect(errorAtrapado.code).toBe(11000);
        });

        test("2. Debería explotar (Error 11000) si dos procesos insertan el mismo DNI de paciente", async () => {
            const pacientePayload = {
                dni: "11222333",
                usuario: "paciente_choque",
                nombre: "Paciente Choque",
                plan: "Basico"
            };

            await PacienteModel.create(pacientePayload);

            let errorAtrapado = null;
            try {
                await PacienteModel.create(pacientePayload);
            } catch (error) {
                errorAtrapado = error;
            }

            expect(errorAtrapado).not.toBeNull();
            expect(errorAtrapado.code).toBe(11000);
        });
    });

    describe("Bloque B: Race Conditions en Operaciones Upsert", () => {
        test("3. Concurrencia Upsert: 10 peticiones creando el MISMO paciente a la vez no deberían duplicarlo", async () => {
            const pacientePayload = {
                dni: "55555555",
                usuario: "usuario_concurrente",
                nombre: "Flash Gordon",
                plan: "Premium"
            };

            // Disparamos 10 requests HTTP simultáneas SIN esperar (await) a la anterior
            const promesas = [];
            for (let i = 0; i < 10; i++) {
                promesas.push(request(app).post("/pacientes").send(pacientePayload));
            }

            // Esperamos a que todas impacten contra el servidor al mismo tiempo
            const resultados = await Promise.all(promesas);

            // Verificamos en la base de datos cuántos documentos se crearon realmente
            const cantidadEnBD = await PacienteModel.countDocuments({ dni: "55555555" });

            // Gracias al upsert que armaste en el repository y al Unique Index, debe haber exactamente 1
            expect(cantidadEnBD).toBe(1);

            // Al menos uno tuvo que haber sido exitoso (status 201 o 200)
            const exitosos = resultados.filter(res => res.status === 201 || res.status === 200);
            expect(exitosos.length).toBeGreaterThan(0);
        });
    });

    describe("Bloque C: El test definitivo de Doble-Booking (Turnos)", () => {
        let idSede, idEspecialidad, medicoMatricula, pacienteDni;

        beforeEach(async () => {
            const especialidad = await EspecialidadModel.create({ nombre: "Endocrinología" });
            idEspecialidad = especialidad._id.toString();

            const sede = await SedeModel.create({ nombre: "Clínica Mayo" });
            idSede = sede._id.toString();

            pacienteDni = "88888888";
            await PacienteModel.create({ dni: pacienteDni, nombre: "Tony Stark", usuario: "ts", plan: "210" });

            medicoMatricula = "MN0001";
            await MedicoModel.create({
                matricula: medicoMatricula,
                nombre: "Dr. Strange",
                usuario: "house_md",
                especialidades: [{ id: idEspecialidad, nombre: "Endocrinología" }],
                sedes: [{ id: idSede, nombre: "Clínica Mayo" }],
                disponibilidades: [{ dia: "Viernes", inicio: "08:00", fin: "18:00" }]
            });
        });

        // Función para obtener el próximo viernes
        const getProximoViernes = () => {
            const d = new Date();
            d.setDate(d.getDate() + ((5 - d.getDay() + 7) % 7 || 7));
            return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
        };

        test("4. Estallido de Turnos: 20 pacientes intentan sacar exactamente el mismo turno a la vez", async () => {
            const fechaViernes = getProximoViernes();

            const payloadBase = {
                medicoMatricula: medicoMatricula,
                sede: idSede,
                especialidad: idEspecialidad,
                fecha: fechaViernes,
                hora: "10:00"
            };

            // Generamos 20 peticiones concurrentes, cada una con un paciente diferente para engañar a la validación
            const promesas = [];
            for (let i = 1; i <= 20; i++) {
                // Creamos pacientes al vuelo para el ataque
                await PacienteModel.create({ dni: `100000${i}`, nombre: `Clon ${i}`, usuario: `c${i}`, plan: "210" });

                const payloadAtaque = { ...payloadBase, pacienteDni: `100000${i}` };
                promesas.push(request(app).post("/turnos").send(payloadAtaque));
            }

            // BOMBARDEO SIMULTÁNEO
            const resultados = await Promise.all(promesas);

            // ANÁLISIS DE RESULTADOS
            const turnosAprobados = resultados.filter(res => res.status === 201);
            const turnosRechazados = resultados.filter(res => res.status >= 400);

            // Verificamos en MongoDB cuántos turnos activos hay para esa fecha y médico
            const [dia, mes, anio] = fechaViernes.split("-");
            const fechaHoraBusqueda = new Date(`${anio}-${mes}-${dia}T10:00:00`);

            const turnosEnDB = await TurnoModel.countDocuments({
                medicoMatricula,
                fechaHora: fechaHoraBusqueda,
                estado: { $in: ['RESERVADO', 'REALIZADO'] }
            });

            // Solo 1 turno debe existir en la base de datos
            expect(turnosEnDB).toBe(1);

            // En las respuestas HTTP, solo 1 debe tener 201, y 19 deben haber sido rechazados (400/409/500)
            expect(turnosAprobados.length).toBe(1);
            expect(turnosRechazados.length).toBe(19);
        });

        test("5. Colisión de modificación: Permite crear un turno en un horario donde antes hubo uno CANCELADO", async () => {
            const fechaViernes = getProximoViernes();
            const [dia, mes, anio] = fechaViernes.split("-");
            const fechaHoraReal = new Date(`${anio}-${mes}-${dia}T10:00:00`);

            // Inyectamos un turno viejo que el usuario canceló
            await TurnoModel.create({
                pacienteDni: "9999",
                medicoMatricula: medicoMatricula,
                sede: { id: idSede, nombre: "Clínica Mayo" },
                especialidad: { id: idEspecialidad, nombre: "Endocrinología" },
                fechaHora: fechaHoraReal,
                estado: "CANCELADO"
            });

            // Intentamos sacar el turno para ese mismo hueco liberado
            const turnoPayload = {
                pacienteDni: pacienteDni,
                medicoMatricula: medicoMatricula,
                sede: idSede,
                especialidad: idEspecialidad,
                fecha: fechaViernes,
                hora: "10:00"
            };

            const response = await request(app).post("/turnos").send(turnoPayload);

            // El índice único parcial en MongoDB debe dejarlo pasar porque el anterior está CANCELADO
            expect(response.status).toBe(201);

            // En la BD ahora deben coexistir ambos registros para el historial, pero con distinto estado
            const countTotal = await TurnoModel.countDocuments({ fechaHora: fechaHoraReal });
            expect(countTotal).toBe(2);
        });
    });
});