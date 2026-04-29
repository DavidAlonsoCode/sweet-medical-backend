import { z } from "zod";

// Define el esquema de Zod para la creación de un turno
export const turnoSchema = z
  .object({
    matriculaMedico: z
      .string()
      .min(1, "La matrícula del médico es obligatoria."), // Validación de matrícula
    fecha: z
      .string()
      .regex(
        /^\d{2}-\d{2}-\d{4}$/,
        "El formato de la fecha debe ser DD-MM-AAAA.",
      ), // Formato de fecha
    hora: z
      .string()
      .regex(/^\d{2}:\d{2}$/, "El formato de la hora debe ser HH:MM."), // Formato de hora
  })
  .superRefine((data, ctx) => {
    // Parsear DD-MM-AAAA a un objeto Date
    const parseDateDDMMYYYY = (dateString) => {
      const [day, month, year] = dateString.split("-").map(Number);
      // El mes en el constructor de Date es 0-indexed (Enero es 0, Diciembre es 11)
      return new Date(year, month - 1, day);
    };

    const inputDateOnly = parseDateDDMMYYYY(data.fecha);
    inputDateOnly.setHours(0, 0, 0, 0); // Resetear la hora para comparar solo la fecha

    // Validar que la fecha no sea anterior a hoy (solo el día)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (inputDateOnly < today) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "La fecha del turno no puede ser anterior al día actual.",
        path: ["fecha"], // Asociar el error al campo 'fecha'
      });
    } else {
      // Validar que la fecha y hora combinadas no sean anteriores al momento actual
      const [day, month, year] = data.fecha.split("-").map(Number);
      const [hours, minutes] = data.hora.split(":").map(Number);
      const fechaHoraTurno = new Date(year, month - 1, day, hours, minutes);

      if (fechaHoraTurno <= new Date()) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "La hora del turno no puede ser anterior al momento actual.",
          path: ["hora"], // Asociar el error al campo 'hora'
        });
      }
    }
  });
