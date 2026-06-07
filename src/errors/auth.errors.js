class AuthError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        this.name = this.constructor.name;
    }
}

class Unauthorized extends AuthError {
  constructor() {
    super(401, `Acceso denegado. No puede acceder a esta ruta.`);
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

class AccessDeniedByIDMatricula extends AuthError {
  constructor(idMatricula) {
    super(401, `Acceso denegado. No tiene permiso para modificar los datos del medico ${idMatricula}.`);
  }
}

class InvalidToken extends AuthError {
    constructor() {
        super(401, `Token inválido o expirado.`);
    }
}

export {
  AuthError,
  AccessDeniedByToken,
  InvalidToken,
  AccessDeniedByIDTurno,
  Unauthorized,
  AccessDeniedByIDMatricula
};