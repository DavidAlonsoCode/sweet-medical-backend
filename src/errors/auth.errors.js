class AuthError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}

class AccessDeniedByToken extends AuthError {
    constructor() {
        super(401, `Acceso denegado. No se proporcionó un token.`);
    }
}

class AccessDeniedByIDTurno extends AuthError {
    constructor(idTurno) {
        super(401, `Acceso denegado. No tiene permiso para ver el turno ${idTurno}.`);
    }
}

class InvalidToken extends AuthError {
    constructor() {
        super(401, `Token inválido o expirado.`);
    }
}

export { AuthError, AccessDeniedByToken, InvalidToken, AccessDeniedByIDTurno };