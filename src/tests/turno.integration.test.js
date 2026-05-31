import { jest } from "@jest/globals";
import request from 'supertest';
import app from '../app.js';
import { connectTestDB, closeTestDB, clearTestDB } from './setup-p.js';

// Importamos los modelos de Mongoose para la inyección directa
import SedeModel from '../models/sede.model.js';
import EspecialidadModel from '../models/especialidad.model.js';
import PacienteModel from '../models/paciente.model.js';
import MedicoModel from '../models/medico.model.js';
import TurnoModel from '../models/turno.model.js';

// Aumentamos el timeout por si la base en memoria tarda en levantar
jest.setTimeout(60000);

beforeAll(async () => {
    await connectTestDB();
});

afterEach(async () => {
    await clearTestDB();
});

afterAll(async () => {
    await closeTestDB();
});

describe('Flujo de Integración: API de Turnos', () => {
    // Variables globales para el scope de los tests
    let idSedePrueba;
    let idEspecialidadPrueba;
    const pacienteDniPrueba = "35123456";
    const medicoMatriculaPrueba = "56998774";

    // Fase Arrange: Preparamos el estado exacto de la base de datos
    beforeEach(async () => {
        // 1. Creamos Especialidad y Sede
        const especialidad = await EspecialidadModel.create({ nombre: "Cardiología" });
        idEspecialidadPrueba = especialidad._id.toString();

        const sede = await SedeModel.create({ nombre: "Sede Central", direccion: "Calle Falsa 123" });
        idSedePrueba = sede._id.toString();

        // 2. Creamos el Paciente
        await PacienteModel.create({
            dni: pacienteDniPrueba,
            nombre: "David Alonso",
            usuario: "dalonso",
            plan: "210"
        });

        // 3. Creamos el Médico asignándole Sede y Especialidad
        await MedicoModel.create({
            matricula: medicoMatriculaPrueba,
            nombre: "Axel Herbas",
            usuario: "aherbas",
            especialidades: [{ id: idEspecialidadPrueba, nombre: "Cardiología" }],
            sedes: [{ id: idSedePrueba, nombre: "Sede Central" }],
            // Le damos disponibilidad los Miércoles de 9 a 18
            disponibilidades: [
                { dia: "Miércoles", inicio: "09:00", fin: "18:00" }
            ]
        });
    });

    it('1. POST /turnos - Debería agendar un turno correctamente si el horario está libre', async () => {
        // Miércoles 20 de Mayo de 2026 (cae dentro de la disponibilidad del médico)
        const turnoPayload = {
            pacienteDni: pacienteDniPrueba,
            medicoMatricula: medicoMatriculaPrueba,
            sede: idSedePrueba,
            especialidad: idEspecialidadPrueba,
            fecha: "20-05-2026",
            hora: "10:30"
        };

        const response = await request(app)
            .post('/turnos')
            .send(turnoPayload);

        // Verificamos obtener un code 201 y el id del turno creado
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');

        // Verificamos que este en la base de datos
        const turnoEnBD = await TurnoModel.findById(response.body.id);
        expect(turnoEnBD).not.toBeNull();
        expect(turnoEnBD.estado).toBe("RESERVADO");
        expect(turnoEnBD.pacienteDni).toBe(pacienteDniPrueba);
    });

    it('2. POST /turnos - Debería fallar si el médico ya tiene un turno en ese horario', async () => {
        // Primero, inyectamos un turno ocupado directamente en la base de datos
        const fechaHoraOcupada = new Date("2026-05-20T13:30:00Z");

        await TurnoModel.create({
            pacienteDni: "99888777", // Otro paciente
            medicoMatricula: medicoMatriculaPrueba,
            sede: { id: idSedePrueba, nombre: "Sede Central" },
            especialidad: { id: idEspecialidadPrueba, nombre: "Cardiología" },
            fechaHora: fechaHoraOcupada,
            estado: "RESERVADO"
        });

        // Ahora intentamos agendar un turno exacto en ese mismo momento con el paciente de prueba
        const turnoPayloadDuplicado = {
            pacienteDni: pacienteDniPrueba,
            medicoMatricula: medicoMatriculaPrueba,
            sede: idSedePrueba,
            especialidad: idEspecialidadPrueba,
            fecha: "20-05-2026",
            hora: "10:30"
        };

        const response = await request(app)
            .post('/turnos')
            .send(turnoPayloadDuplicado);

        // Verificamos que service tire un error 4oo y el mensaje correspondiente
        expect(response.status).toBeGreaterThanOrEqual(400);
        expect(response.body.message).toBeDefined();
    });
});