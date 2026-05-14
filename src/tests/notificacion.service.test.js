import { jest } from "@jest/globals";
import NotificacionService from "../services/notificacion.service.js";
import { connectTestDB, clearTestDB, closeTestDB } from "./setup-p.js";

jest.setTimeout(60000);

describe("NotificacionService", () => {
    let notificacionService;

    beforeAll(async () => {
        await connectTestDB();
    });

    beforeEach(async () => {
        await clearTestDB();
        notificacionService = NotificacionService.instance();
    });

    afterAll(async () => {
        await closeTestDB();
    });

    test("debería crear una notificación correctamente", async () => {
        const id = await notificacionService.createNotificacion({
            destinatario: "paciente1",
            remitente: "sistema",
            mensaje: "Su turno ha sido confirmado.",
        });
        expect(id).toBeDefined();
    });

    test("debería obtener notificaciones sin leer y leídas", async () => {
        const id = await notificacionService.createNotificacion({
            destinatario: "paciente1",
            remitente: "sistema",
            mensaje: "Mensaje de prueba",
        });

        let sinLeer = await notificacionService.getNotificacionesSinLeer("paciente1");
        expect(sinLeer.length).toBe(1);
        expect(sinLeer[0].leida).toBe(false);

        await notificacionService.marcarComoLeida(id);

        sinLeer = await notificacionService.getNotificacionesSinLeer("paciente1");
        expect(sinLeer.length).toBe(0);

        const leidas = await notificacionService.getNotificacionesLeidas("paciente1");
        expect(leidas.length).toBe(1);
        expect(leidas[0].leida).toBe(true);
    });

    test("debería fallar al intentar crear una notificación sin campos requeridos", async () => {
        try {
            await notificacionService.createNotificacion({
                destinatario: "paciente1",
            });
            throw new Error("No debería haber pasado");
        } catch (error) {
            expect(error.name).toBe("NotificacionMissingFieldsError");
            expect(error.status).toBe(400);
        }
    });

    test("debería fallar al intentar marcar como leída una notificación inexistente", async () => {
        // Usamos un ObjectId válido de Mongo pero inexistente
        const fakeId = "507f1f77bcf86cd799439011";
        try {
            await notificacionService.marcarComoLeida(fakeId);
            throw new Error("No debería haber pasado");
        } catch (error) {
            expect(error.name).toBe("NotificacionNotFoundError");
            expect(error.status).toBe(404);
        }
    });

    test("debería filtrar las notificaciones correctamente por destinatario", async () => {
        await notificacionService.createNotificacion({
            destinatario: "pacienteA",
            remitente: "sistema",
            mensaje: "Mensaje para A",
        });

        await notificacionService.createNotificacion({
            destinatario: "pacienteB",
            remitente: "sistema",
            mensaje: "Mensaje para B",
        });

        const sinLeerA = await notificacionService.getNotificacionesSinLeer("pacienteA");
        const sinLeerB = await notificacionService.getNotificacionesSinLeer("pacienteB");

        expect(sinLeerA.length).toBe(1);
        expect(sinLeerB.length).toBe(1);
        expect(sinLeerA[0].destinatario).toBe("pacienteA");
    });
});
