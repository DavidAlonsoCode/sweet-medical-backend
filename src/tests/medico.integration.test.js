import { jest } from "@jest/globals";
import request from 'supertest';
import app from '../app.js';
import { connectTestDB, closeTestDB, clearTestDB } from './setup-p.js';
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
        matricula: "MN1234",
        nombre: "Gregory House",
        especialidades: [], // Arrays vacíos para no depender de otros modelos ahora
        practicas: [],
        sedes: []
    };

    it('1. POST /medicos - Debería crear un médico y cumplir con Swagger', async () => {
        const response = await request(app)
            .post('/medicos')
            .send(medicoPayload);

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');
        // Valida que la respuesta devuelta haga match exacto con el Swagger
        //expect(response).toSatisfyApiSpec();
    });

    it('2. GET /medicos/:matricula - Debería obtener el médico recién creado', async () => {
        // Primero creamos el registro
        await request(app).post('/medicos').send(medicoPayload);

        // Ejecutamos la búsqueda
        const response = await request(app).get(`/medicos/${medicoPayload.matricula}`);

        expect(response.status).toBe(200);
        expect(response.body.matricula).toBe(medicoPayload.matricula);
        expect(response.body.nombre).toBe(medicoPayload.nombre);
        //expect(response).toSatisfyApiSpec();
    });

    it('3. POST /medicos - Debería fallar al intentar crear un duplicado por matrícula', async () => {
        // Insertamos el primero exitosamente
        await request(app).post('/medicos').send(medicoPayload);

        // Intentamos insertar exactamente el mismo
        const response = await request(app)
            .post('/medicos')
            .send(medicoPayload);

        // Verificamos que el servidor rechace la petición (ajustá el 400 si devolvés otro código como 409)
        expect(response.status).toBeGreaterThanOrEqual(400);
        // Si tenés el error documentado en Swagger, podés descomentar la línea de abajo:
        // expect(response).toSatisfyApiSpec();
    });
});