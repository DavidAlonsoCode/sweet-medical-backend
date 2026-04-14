class MedicoError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}

class MedicoNotFoundError extends MedicoError {
    constructor(matricula) {
        super(404, `Usuario con matricula: ${matricula} no encontrado`);
    }
}

class MedicoAlreadyExistsError extends MedicoError {
    constructor(matricula) {
        super(409, `Ya existe un usuario con matricula: ${matricula}`);
    }
}

class MedicoMissingFieldsError extends MedicoError {
    constructor(payload) {
        const fields = ['matricula', 'usuario', 'nombre'].filter(field => !payload[field]);
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export {
    MedicoError,
    MedicoNotFoundError,
    MedicoAlreadyExistsError,
    MedicoMissingFieldsError
};