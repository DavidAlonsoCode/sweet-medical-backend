import { jest } from "@jest/globals";
import request from 'supertest';
import app from '../app.js';
import { connectTestDB, closeTestDB, clearTestDB, generateTestToken } from './setup-p.js';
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

describe('Flujo de Integración: API de Médicos', () => {
    const medicoPayload = {
        usuario: "dr_house",
        password: "securepassword", // <-- AGREGADO
        matricula: "MN1234",
        nombre: "Gregory House",
        especialidades: [],
        practicas: [],
        sedes: []
    };

    it('1. POST /medicos - Debería crear un médico y cumplir con Swagger', async () => {
        const response = await request(app)
            .post('/medicos')
            .send(medicoPayload);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');
    });

    it('2. GET /medicos/:matricula - Debería obtener el médico recién creado', async () => {
        await request(app).post('/medicos').send(medicoPayload);

        const token = generateTestToken({ rol: "MEDICO", identificador: medicoPayload.matricula });
        const response = await request(app)
            .get(`/medicos/${medicoPayload.matricula}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.matricula).toBe(medicoPayload.matricula);
        expect(response.body.nombre).toBe(medicoPayload.nombre);
    });

    it('3. POST /medicos - Debería fallar al intentar crear un duplicado por matrícula', async () => {
        await request(app).post('/medicos').send(medicoPayload);

        const response = await request(app)
            .post('/medicos')
            .send(medicoPayload);

        expect(response.status).toBeGreaterThanOrEqual(400);
    });
});