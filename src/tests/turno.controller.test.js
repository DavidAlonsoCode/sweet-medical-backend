import { jest } from "@jest/globals";
import TurnoController from "../controllers/turno.controller.js";

describe("TurnoController UNIT", () => {
    let mockTurnoService;
    let turnoController;
    let req, res, next;

    beforeEach(() => {
        mockTurnoService = {
            createTurno: jest.fn(),
            getTurnos: jest.fn(),
            cambiarHorarioTurno: jest.fn(),
        };

        turnoController = new TurnoController({ turnoService: mockTurnoService });

        req = { body: {}, params: {}, query: {} };
        res = {
            status: jest.fn().mockReturnThis(),
            json: jest.fn(),
        };
        next = jest.fn();
    });

    describe("createTurno", () => {
        test("debería devolver 201 y el ID del turno si la creación es exitosa", async () => {
            req.body = { pacienteDni: "123", medicoMatricula: "456", fecha: "20-05-2026", hora: "10:00" };
            mockTurnoService.createTurno.mockResolvedValue("id_turno_999");

            await turnoController.createTurno(req, res);

            expect(mockTurnoService.createTurno).toHaveBeenCalledWith(req.body);
            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith({ id: "id_turno_999" });
        });

        test("debería atrapar el error del servicio y devolver el statusCode correspondiente (ej: 409 Conflicto)", async () => {
            const mockError = new Error("El médico ya tiene un turno");
            mockError.statusCode = 409; // Simulamos un error custom de dominio
            mockTurnoService.createTurno.mockRejectedValue(mockError);

            await turnoController.createTurno(req, res);

            expect(res.status).toHaveBeenCalledWith(409);
            expect(res.json).toHaveBeenCalledWith({ message: "El médico ya tiene un turno" });
        });
    });

    describe("getAllTurnos (Paginación)", () => {
        test("debería separar page y limit y pasarlos al servicio junto con los filtros", async () => {
            req.query = { page: "2", limit: "5", estado: "RESERVADO" };
            const respuestaMock = { data: [], meta: { currentPage: 2 } };

            mockTurnoService.getTurnos.mockResolvedValue(respuestaMock);

            await turnoController.getAllTurnos(req, res, next);

            // Verificamos que parsea a enteros y separa correctamente el objeto de filtros
            expect(mockTurnoService.getTurnos).toHaveBeenCalledWith(2, 5, { estado: "RESERVADO" });
            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith(respuestaMock);
        });
    });

    describe("cambiarHorarioTurno", () => {
        test("debería devolver mensaje de éxito con status 200", async () => {
            req.params = { id: "turno123" };
            req.body = { fecha: "25-05-2026", hora: "16:00" };

            mockTurnoService.cambiarHorarioTurno.mockResolvedValue("turno123");

            await turnoController.cambiarHorarioTurno(req, res, next);

            expect(res.status).toHaveBeenCalledWith(200);
            expect(res.json).toHaveBeenCalledWith({
                message: "El horario del turno con ID turno123 ha sido modificado exitosamente."
            });
        });
    });
});