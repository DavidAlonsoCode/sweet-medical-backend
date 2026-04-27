import { TurnoValidationError } from "../errors/turno.errors.js";

// Este middleware se va a encargar de validar los datos del body antes de que lleguen al service
export const validateTurnoSchemaMiddleware = (schema) => (req, res, next) => {
    try {
        // Aca validamos los datos del body con el esquema de zod definido en turnoSchemas
        schema.parse(req.body);
        next();
    } catch (error) {
        // Si falla la validacion, lanzamos turnoValidationError
        next(new TurnoValidationError(error.issues));
    }
};