import { jest } from '@jest/globals';
import TurnoService from '../services/turno.service.js';

describe("TurnoService", () => {

    let turnoService;

    beforeEach(() => {
        // Instanciamos el servicio antes de cada test para arrancar limpios
        turnoService = TurnoService.instance();
        // Limpiamos la "BD" mockeada para que los tests no se pisen y nos vuelvan locos
        turnoService.turnoRepository.turnos = [];
        turnoService.turnoRepository.nextId = 0;
    });

    test("debería fallar si faltan campos", () => {
        // Le mandamos un objeto vacío a ver si Zod hace su laburo y lo rebota
        return turnoService.createTurno({})
            .then(
                () => {
                    // Si entra acá, estamos al horno porque Zod se durmió
                    throw new Error("No deberia haber pasado");
                },
                (error) => {
                    // Chequeamos que el error sea de Zod y falten los 3 campos clave
                    expect(error.name).toBe("ZodError");
                    expect(error.issues).toHaveLength(3);
                }
            );
    });

    test("debería crear un turno correctamente", () => {
        // Camino feliz: le pasamos all joya
        return turnoService.createTurno({
            matriculaMedico: "77001234", // Usamos al doc Fede Scarpa
            fecha: "11-05-2026",         // Formato que pide Zod, un lunes a futuro
            hora: "10:00"                // Cae justo en su horario
        })
            .then((id) => {
                // Si nos devuelve un ID, es porque se guardó bien
                expect(id).toBeDefined();
            });
    });

    test("debería fallar si el médico no existe", () => {
        return turnoService.createTurno({
            matriculaMedico: "999999", // Le mandamos fruta con la matrícula
            fecha: "11-05-2026",       // Las fechas bien para que Zod no rompa las bolas antes de tiempo
            hora: "10:00"
        })
            .then(
                () => {
                    throw new Error("No deberia haber pasado");
                },
                (error) => {
                    // Acá tiene que saltar nuestro error custom, no el de Zod
                    expect(error.name).toBe("MedicoNotFoundError");
                }
            );
    });

    test("Deberia fallar si el turno no existe al buscar por ID", () => {
        return turnoService.getTurnoById("999") // ID inventado
            .then(
                () => {
                    throw new Error("No deberia haber pasado");
                },
                (error) => {
                    // Nos tiene que decir que no encontró nada
                    expect(error.name).toBe("TurnoNotFoundError");
                }
            );
    });

    test("deberia devolver un turno existente", () => {
        // Primero lo creamos para tener algo que buscar
        return turnoService.createTurno({
            matriculaMedico: "77001234",
            fecha: "11-05-2026",
            hora: "10:00"
        })
            .then((id) => {
                // Lo vamos a ir a buscar a ver si está
                return turnoService.getTurnoById(id);
            })
            .then((turno) => {
                // Chequeamos que no venga vacío
                expect(turno).toBeDefined();
                expect(turno.id).toBeDefined();
            });
    });

    test("deberia fallar al cancelar un turno que no existe", () => {
        return turnoService.cancelTurno("999") // Le pasamos un ID cualquiera
            .then(
                () => {
                    throw new Error("No deberia haber pasado");
                },
                (error) => {
                    // Lo mismo de antes, nos tiene que rebotar
                    expect(error.name).toBe("TurnoNotFoundError");
                }
            );
    });

    test("debería cancelar un turno correctamente", () => {
        return turnoService.createTurno({
            matriculaMedico: "77001234",
            fecha: "11-05-2026",
            hora: "11:00" // Cambiamos la hora para no chocar con el otro test
        })
            .then((id) => {
                // Lo damos de baja
                return turnoService.cancelTurno(id);
            })
            .then((turnoCanceladoId) => {
                // Confirmamos que nos devuelva el ID del turno que se fletó
                expect(turnoCanceladoId).toBeDefined();
            });
    });

    test("debería fallar si intento cancelar con menos de 1 hora de anticipación", () => {
        // Armamos una fecha apenitas en el futuro (30 min) para forzar el error de negocio
        const now = new Date();
        const fechaFuturaCercana = new Date(now.getTime() + 30 * 60000);

        // Atajo tremendo: le clavamos el turno directo al array del repo.
        // Hacemos esto para saltearnos a Zod y all el bardo, queremos probar SOLO la cancelación.
        return turnoService.turnoRepository.createTurno({
            matriculaMedico: "77001234",
            fechaHora: fechaFuturaCercana
        })
            .then((turno) => {
                // Intentamos darlo de baja, debería explotar
                return turnoService.cancelTurno(turno.id);
            })
            .then(
                () => {
                    throw new Error("No deberia haber pasado");
                },
                (error) => {
                    // Chequeamos que salte exactamente la validación del tiempo límite
                    expect(error.name).toBe("TurnoCancelationTimeError");
                }
            );
    });

});



