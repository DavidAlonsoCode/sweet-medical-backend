import { jest } from "@jest/globals";
import request from "supertest";
import mongoose from "mongoose";

import app from "../app.js";

import {
  connectTestDB,
  clearTestDB,
  closeTestDB,
  generateTestToken,
} from "./setup-p.js";

import ObraSocialModel from "../models/obraSocial.model.js";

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

describe("Flujo de Integración: API de Pacientes", () => {
  let obraSocial;

  beforeEach(async () => {
    obraSocial = await ObraSocialModel.create({
      nombre: "OSDE",
      planes: ["210", "310"],
    });
  });

  const pacientePayload = {
    usuario: "emanuel123",
    password: "securepassword", // <-- AGREGADO
    dni: "40111222",
    nombre: "Emanuel Lucangioli",
    plan: "210",
  };

  it("1. POST /pacientes - debería crear un paciente", async () => {
    const response = await request(app)
        .post("/pacientes")
        .send({
          ...pacientePayload,
          obraSocial: obraSocial._id.toString(),
        });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("id");
  });

  it("2. GET /pacientes/:dni - debería obtener el paciente creado", async () => {
    await request(app)
        .post("/pacientes")
        .send({
          ...pacientePayload,
          obraSocial: obraSocial._id.toString(),
        });

    const token = generateTestToken({ rol: "PACIENTE", identificador: pacientePayload.dni });
    const response = await request(app)
        .get(`/pacientes/${pacientePayload.dni}`)
        .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.dni).toBe(pacientePayload.dni);
    expect(response.body.nombre).toBe(pacientePayload.nombre);
  });

  it("3. POST /pacientes - debería fallar por DNI duplicado", async () => {
    await request(app)
        .post("/pacientes")
        .send({
          ...pacientePayload,
          obraSocial: obraSocial._id.toString(),
        });

    const response = await request(app)
        .post("/pacientes")
        .send({
          ...pacientePayload,
          obraSocial: obraSocial._id.toString(),
        });

    expect(response.status).toBe(409);
  });

  it("4. PUT /pacientes/:dni - debería actualizar un paciente", async () => {
    await request(app)
        .post("/pacientes")
        .send({
          ...pacientePayload,
          obraSocial: obraSocial._id.toString(),
        });

    const token = generateTestToken({ rol: "PACIENTE", identificador: pacientePayload.dni });
    const response = await request(app)
        .put(`/pacientes/${pacientePayload.dni}`)
        .set("Authorization", `Bearer ${token}`)
        .send({
          nombre: "Emanuel Updated",
        });

    expect(response.status).toBe(200);
    expect(response.body.nombre).toBe("Emanuel Updated");
  });

  it("5. DELETE /pacientes/:dni - debería eliminar un paciente", async () => {
    await request(app)
        .post("/pacientes")
        .send({
          ...pacientePayload,
          obraSocial: obraSocial._id.toString(),
        });

    const response = await request(app).delete(
        `/pacientes/${pacientePayload.dni}`
    );

    expect(response.status).toBe(204);
  });

  it("6. GET /pacientes/:dni - debería devolver 404 si no existe", async () => {
    const token = generateTestToken({ rol: "PACIENTE", identificador: "99999999" });
    const response = await request(app)
        .get("/pacientes/99999999")
        .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
  });

  it("7. POST /pacientes - debería fallar por datos inválidos", async () => {
    const response = await request(app)
        .post("/pacientes")
        .send({
          dni: "12",
          usuario: "ab",
        });

    expect(response.status).toBe(400);
  });
});