import { jest } from "@jest/globals";
import TurnoService from "../services/turno.service.js";

describe("TurnoService", () => {
  let turnoService;
  // Precondiciones antes de los tests
  beforeEach(() => {
    turnoService = TurnoService.instance();
    turnoService.turnoRepository.turnos = [];
    turnoService.turnoRepository.nextId = 0;

    turnoService.pacienteService.pacienteRepository.pacientes = [];
    turnoService.pacienteService.pacienteRepository.nextId = 0;

    return turnoService.pacienteService.createPaciente({
    usuario: "test",
    dni: "35123456",
    nombre: "Paciente Test"
    });
  });

  /*    test("debería fallar si faltan campos", () => {
        // El objetivo es que Zod tire error
        return turnoService.createTurno({})
            .then(
                () => {
                    // Si la promise fue exitosa, tiene que tirar un error
                    throw new Error("No deberia haber pasado");
                },
                (error) => {
                    // Si la promise devolvió un error, tiene que ser de TurnoValidationError
                    expect(error.name).toBe("TurnoValidationError");
                    expect(error.issues).toHaveLength(3);
                }
            );
    });
    Se comenta este bloque porque turnoService ya no realiza esta validacion*/

  test("debería crear un turno correctamente", () => {
    // Le pasamos el formato de un turno correcto y datos validos
    return turnoService
      .createTurno({
        pacienteDni: "35123456",
        medicoMatricula: "77001234", // <- CORREGIDO
        sede: "Sanatorio Finochietto", // <- NUEVO REQUISITO
        especialidad: "Cardiología",   // <- NUEVO REQUISITO
        fecha: "11-05-2026",
        hora: "10:00",
      })
      .then((id) => {
        // Si se resuelve con exito, debe devolver el id del turno
        expect(id).toBeDefined();
      });
  });

  test("debería fallar si el médico no existe", () => {
    // Le pasamos el formato de un turno correcto y datos NO validos
    return turnoService
      .createTurno({
        pacienteDni: "35123456",
        medicoMatricula: "999999", // La matricula no existe
        sede: "Sanatorio Finochietto",
        especialidad: "Cardiología",
        fecha: "11-05-2026",
        hora: "10:00",
      })
      .then(
        () => {
          throw new Error("No deberia haber pasado");
        },
        (error) => {
          // Tiene que tirar MedicoNotFoundError
          expect(error.name).toBe("MedicoNotFoundError");
        },
      );
  });

  test("Deberia fallar si el turno no existe al buscar por ID", () => {
    return turnoService
      .getTurnoById("999") // No existe el id
      .then(
        () => {
          throw new Error("No deberia haber pasado");
        },
        (error) => {
          // Tiene que tirar TurnoNotFoundError
          expect(error.name).toBe("TurnoNotFoundError");
        },
      );
  });

  test("deberia devolver un turno existente", () => {
    return turnoService
      .createTurno({
        pacienteDni: "35123456",
        medicoMatricula: "77001234",
        sede: "Sanatorio Finochietto",
        especialidad: "Cardiología",
        fecha: "11-05-2026",
        hora: "10:00",
      })
      .then((id) => {
        // Lo creamos y automaticamente lo buscamos
        return turnoService.getTurnoById(id);
      })
      .then((turno) => {
        // Tiene que devolver el turno
        expect(turno).toBeDefined();
        expect(turno.id).toBeDefined();
      });
  });

  test("deberia fallar al cancelar un turno que no existe", () => {
    return turnoService
      .cancelTurno("999") // No existe el id, por lo que debe tirar TurnoNotFoundError
      .then(
        () => {
          throw new Error("No deberia haber pasado");
        },
        (error) => {
          expect(error.name).toBe("TurnoNotFoundError");
        },
      );
  });

  test("deberia devolver un turno existente", () => {
      return turnoService
          .createTurno({
              pacienteDni: "35123456",
              medicoMatricula: "77001234",
              sede: "Sanatorio Finochietto",
              especialidad: "Cardiología",
              fecha: "11-05-2026",
              hora: "10:00",
          })
          .then((id) => {
              // Lo creamos y automaticamente lo buscamos
              return turnoService.getTurnoById(id);
          })
          .then((turno) => {
              // Tiene que devolver el turno
              expect(turno).toBeDefined();
              expect(turno.id).toBeDefined();
          });
  });

  test("debería cancelar un turno correctamente", () => {
      return turnoService
          .createTurno({
              pacienteDni: "35123456",
              medicoMatricula: "77001234",
              sede: "Sanatorio Finochietto",
              especialidad: "Cardiología",
              fecha: "11-05-2026",
              hora: "11:00",
          })
          .then((id) => {
              // Lo creamos y automaticamente lo cancelamos
              return turnoService.cancelTurno(id);
          })
          .then((turnoCanceladoId) => {
              // Tiene que devolver el id del turno cancelado
              expect(turnoCanceladoId).toBeDefined();
          });
  });

  test("debería fallar si intento cancelar con menos de 1 hora de anticipación", () => {
    // Armamos una fechaFuturaCercana que es 30 minutos en el futuro
    const now = new Date();
    const fechaFuturaCercana = new Date(now.getTime() + 30 * 60000);

    // Solo para el test, inyectamos un turno directo a turnoRepository con el formato que utiliza
    return turnoService.turnoRepository
      .createTurno({
        medicoMatricula: "77001234",
        fechaHora: fechaFuturaCercana,
      })
      .then((turno) => {
        // Si lo cancelamos, debe tirar TurnoCancelationTimeError porque es menor a 1 hora
        return turnoService.cancelTurno(turno.id);
      })
      .then(
        () => {
          throw new Error("No deberia haber pasado");
        },
        (error) => {
          expect(error.name).toBe("TurnoCancelationTimeError");
        },
      );
  });
});
