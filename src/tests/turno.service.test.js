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
                    expect(error.message).toBe("Faltan campos requeridos");
                }
            );
    });

    //Si pasa: turno valido
    test("debería crear un turno correctamente", () => {
        return turnoService.createTurno({ //aca su le paso medico y fecha
            medicoId: "1",
            fecha: "2026-05-11T10:00:00"
        })
        .then((id) => {
            expect(id).toBeDefined(); //si nunca se le asigno nada a esta variable => falla
        });
    });

});