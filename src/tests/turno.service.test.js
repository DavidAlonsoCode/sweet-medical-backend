import TurnoService from '../services/turno.service.js';

describe("TurnoService", () => {

    const turnoService = TurnoService.instance();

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

});