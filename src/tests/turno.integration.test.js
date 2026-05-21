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

    // Función auxiliar para buscar siempre el próximo Miércoles (día 3)
    const getProximoMiercoles = () => {
        const fecha = new Date();
        // 0 = Domingo, 1 = Lunes, 2 = Martes, 3 = Miércoles
        const diasHastaMiercoles = (3 - fecha.getDay() + 7) % 7;

        // Si hoy es miércoles, le sumamos 7 días para que sea la semana que viene
        const diasASumar = diasHastaMiercoles === 0 ? 7 : diasHastaMiercoles;
        fecha.setDate(fecha.getDate() + diasASumar);

        const dia = String(fecha.getDate()).padStart(2, '0');
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const anio = fecha.getFullYear();
        return `${dia}-${mes}-${anio}`;
    };

    it('1. POST /turnos - Debería agendar un turno correctamente si el horario está libre', async () => {
        const fechaTest = getProximoMiercoles(); // Garantizamos que sea Miércoles

        const turnoPayload = {
            pacienteDni: pacienteDniPrueba,
            medicoMatricula: medicoMatriculaPrueba,
            sede: idSedePrueba,
            especialidad: idEspecialidadPrueba,
            fecha: fechaTest,
            hora: "10:30"
        };

        const response = await request(app).post('/turnos').send(turnoPayload);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');

        const turnoEnBD = await TurnoModel.findById(response.body.id);
        expect(turnoEnBD).not.toBeNull();
        expect(turnoEnBD.estado).toBe("RESERVADO");
    });

    it('2. POST /turnos - Debería fallar si el médico ya tiene un turno en ese horario', async () => {
        const fechaTest = getProximoMiercoles();
        const [dia, mes, anio] = fechaTest.split('-');

        // ¡CORRECCIÓN ACÁ! Le quitamos la "Z" para que sea horario local y choque exactamente
        // con la validación de tu TurnoService.
        const fechaHoraOcupada = new Date(`${anio}-${mes}-${dia}T10:30:00`);

        // Insertamos el turno ocupado
        await TurnoModel.create({
            pacienteDni: "99888777",
            medicoMatricula: medicoMatriculaPrueba,
            sede: { id: idSedePrueba, nombre: "Sede Central" },
            especialidad: { id: idEspecialidadPrueba, nombre: "Cardiología" },
            fechaHora: fechaHoraOcupada,
            estado: "RESERVADO"
        });

        const turnoPayloadDuplicado = {
            pacienteDni: pacienteDniPrueba,
            medicoMatricula: medicoMatriculaPrueba,
            sede: idSedePrueba,
            especialidad: idEspecialidadPrueba,
            fecha: fechaTest,
            hora: "10:30"
        };

        const response = await request(app).post('/turnos').send(turnoPayloadDuplicado);

        expect(response.status).toBeGreaterThanOrEqual(400);
    });
});