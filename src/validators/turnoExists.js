import { TurnoNotFoundError } from "../errors/turno.errors.js";

export function turnoExists(turno, id) {
    return turno ?
        Promise.resolve(turno) :
        Promise.reject(new TurnoNotFoundError(id));
}