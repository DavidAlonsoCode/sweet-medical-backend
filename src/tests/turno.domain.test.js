import Turno from "../domain/Turno.js";

describe("Turno Domain", () => {

  test("debería crear un turno correctamente", () => {

    const turno = new Turno({
      pacienteDni: "40111222",
      medicoMatricula: "1234",
      fechaHora: new Date("2026-06-20T10:00:00"),
      estado: "RESERVADO",
      sede: "SEDE_CENTRAL",
      especialidad: "Cardiologia",
    });

    expect(turno.pacienteDni).toBe("40111222");
    expect(turno.estado).toBe("RESERVADO");
    expect(turno.sede).toBe("SEDE_CENTRAL");
  });

  test("debería marcar un turno como realizado", () => {

    const fechaPasada = new Date();
    fechaPasada.setHours(fechaPasada.getHours() - 2);

    const turno = new Turno({
      pacienteDni: "40111222",
      medicoMatricula: "1234",
      fechaHora: fechaPasada,
      estado: "RESERVADO",
      sede: "SEDE_CENTRAL",
      especialidad: "Cardiologia",
    });

    turno.marcarComoRealizado();

    expect(turno.estado).toBe("REALIZADO");
  });

  test("no debería marcar como realizado un turno futuro", () => {

    const fechaFutura = new Date();
    fechaFutura.setHours(fechaFutura.getHours() + 5);

    const turno = new Turno({
      pacienteDni: "40111222",
      medicoMatricula: "1234",
      fechaHora: fechaFutura,
      estado: "RESERVADO",
      sede: "SEDE_CENTRAL",
      especialidad: "Cardiologia",
    });

    expect(() => {
      turno.marcarComoRealizado();
    }).toThrow();
  });

});

