import { jest } from '@jest/globals';
import TurnoService from '../services/turno.service.js';

describe("TurnoService", () => {

    let turnoService;

    beforeEach(() => {
        turnoService = TurnoService.instance();
        turnoService.turnoRepository.turnos = [];
        turnoService.turnoRepository.nextId = 0;
     });

    //No pasa: faltan campos
    test("debería fallar si faltan campos", () => {
        return turnoService.createTurno({}) // no le estoy pasando medicoId ni fecha
            .then(
                () => {
                    throw new Error("No deberia haber pasado");
                },
                (error) => {
                    expect(error.name).toBe("ZodError");
                    expect(error.issues).toHaveLength(3); // matriculaMedico, fecha y hora son obligatorios
                }
            );
    });

    //Si pasa: turno valido
    test("debería crear un turno correctamente", () => {
        return turnoService.createTurno({ 
            matriculaMedico: "77001234", // Matrícula de Fede Scarpa
            fecha: "11-05-2026",         // 11 de Mayo de 2026 cae Lunes (futuro)
            hora: "10:00"                // Dentro de su disponibilidad (09:00 a 13:00)
        })
        .then((id) => {
            expect(id).toBeDefined(); //si nunca se le asigno nada a esta variable => falla
        });
    });

    test("debería fallar si el médico no existe", () => {
        return turnoService.createTurno({
            medicoId: 999,
            fecha: "2026-05-11T10:00:00"
        })
        .then(
            () => {
                throw new Error("No deberia haber pasado");
            },
            (error) => {
                expect(error.message).toBe("No se encontro el medico");
            }
        );
    });

    test("Deberia fallar si el turno no existe", () => {
        return turnoService.getTurnoById("999")
            .then(
                () => {
                    throw new Error("No deberia haber pasado");
                },
                (error) => {
                    expect(error.message).toBe("Turno no encontrado");
                }
            );
    });

    test("deberia devivler un turno existente", () => {
        return turnoService.createTurno({
            medicoId: "1",
            fecha: "2026-05-11T10:00"
        })
        .then((id) => {
            return turnoService.getTurnoById(id);
        })
        .then((turno) => {
          expect(turno).toBeDefined();
          expect(turno.id).toBeDefined();  
        })
    });

    test("deberia fallar al eliminar un turno que no existe", () => {
        return turnoService.deleteTurno("999")
            .then(
                () => {
                    throw new Error("No deberia haber pasado");
                },
                (error) => {
                    expect(error.message).toBe("Turno no encontrado");
                }
            );
    });

    test("debería eliminar un turno correctamente", () => {

    const fecha = "2026-05-11T10:00"; // Lunes válido

    return turnoService.createTurno({
        medicoId: "1",
        fecha: fecha
    })
    .then((id) => {
        return turnoService.deleteTurno(id);
    })
    .then((turnoEliminado) => {
        expect(turnoEliminado).toBeDefined();
    });
    });

test("debería fallar si intento cancelar con menos de 1 hora", () => {

    const fecha = new Date(Date.now() + 30 * 60000);

    return turnoService.turnoRepository.createTurno({
        medicoId: "1",
        fecha: fecha,
        estado: "PENDIENTE"
    })
    .then((turno) => {
        return turnoService.deleteTurno(turno.id);
    })
    .then(
        () => {
            throw new Error("No deberia haber pasado");
        },
        (error) => {
            expect(error.message).toBe("Solo se puede cancelar con 1 hora de anticipacion");
        }
    );
});


});



