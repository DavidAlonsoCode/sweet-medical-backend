import { jest } from "@jest/globals";
import TurnoService from "../services/turno.service.js";
import { TurnoError } from "../errors/turno.errors.js";

describe("TurnoService UNIT", () => {
    let turnoRepository;
    let medicoService;
    let pacienteService;
    let notificacionService;
    let turnoService;

    beforeEach(() => {
        turnoRepository = {
            createTurno: jest.fn(),
            getAllTurnos: jest.fn(),
            getTurnoById: jest.fn(),
            updateTurnoById: jest.fn(),
            deleteTurnoById: jest.fn(),
        };
        medicoService = { 
            getMedicoByMatricula: jest.fn().mockResolvedValue(null), 
            getMedicos: jest.fn().mockResolvedValue({ data: [] }) 
        };
        pacienteService = { getPacienteByDni: jest.fn().mockResolvedValue(null) };
        notificacionService = { createNotificacion: jest.fn().mockResolvedValue(true) };

        turnoService = new TurnoService({
            turnoRepository,
            medicoService,
            pacienteService,
            notificacionService,
        });
    });

    describe("buscarTurnosDisponibles", () => {
        test("debería fallar si no se envía el DNI del paciente (necesario para coberturas)", async () => {
            const filtrosIncompletos = { medicoMatricula: "MN123" };

            await expect(turnoService.buscarTurnosDisponibles(filtrosIncompletos))
                .rejects
                .toThrow(TurnoError);

            await expect(turnoService.buscarTurnosDisponibles(filtrosIncompletos))
                .rejects
                .toThrow("El DNI del paciente es obligatorio");
        });
    });

    describe("confirmarTurno", () => {
        test("debería rechazar la confirmación si el turno ya está CANCELADO", async () => {
            turnoRepository.getTurnoById.mockResolvedValue({
                id: "turno123",
                estado: "CANCELADO",
            });

            await expect(turnoService.confirmarTurno("turno123"))
                .rejects
                .toThrow(TurnoError);

            expect(turnoRepository.updateTurnoById).not.toHaveBeenCalled();
        });

        test("debería confirmar el turno y notificar al paciente", async () => {
            turnoRepository.getTurnoById.mockResolvedValue({
                id: "turno123",
                estado: "RESERVADO",
                pacienteDni: "12345678",
                fechaHora: new Date()
            });

            turnoRepository.updateTurnoById.mockResolvedValue({
                id: "turno123",
                estado: "CONFIRMADO",
                pacienteDni: "12345678",
                fechaHora: new Date()
            });

            notificacionService.createNotificacion.mockResolvedValue(true);

            const result = await turnoService.confirmarTurno("turno123");

            expect(result).toBe("turno123");
            expect(turnoRepository.updateTurnoById).toHaveBeenCalledWith("turno123", { estado: "CONFIRMADO" });
            expect(notificacionService.createNotificacion).toHaveBeenCalledTimes(1);
        });
    });

    describe("cambiarHorarioTurno", () => {
        test("debería fallar si se intenta cambiar exactamente al mismo horario actual", async () => {
            // Generamos una fecha a 10 días en el futuro para evitar que verifyCancelTime lance error
            const fechaFutura = new Date();
            fechaFutura.setDate(fechaFutura.getDate() + 10);
            fechaFutura.setHours(10, 30, 0, 0);

            const dia = String(fechaFutura.getDate()).padStart(2, '0');
            const mes = String(fechaFutura.getMonth() + 1).padStart(2, '0');
            const anio = fechaFutura.getFullYear();
            const fechaTest = `${dia}-${mes}-${anio}`;

            turnoRepository.getTurnoById.mockResolvedValue({
                id: "turno123",
                estado: "RESERVADO",
                fechaHora: fechaFutura // Usamos la fecha futura
            });

            await expect(turnoService.cambiarHorarioTurno("turno123", fechaTest, "10:30"))
                .rejects
                .toThrow("El nuevo horario debe ser diferente al actual.");
        });
    });
});