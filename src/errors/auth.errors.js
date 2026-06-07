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

class AccessDeniedByIDMedico extends AuthError {
  constructor(matriculaMedico) {
    super(401, `Acceso denegado. No tiene permiso para modificar los datos del medico ${matriculaMedico}.`);
  }
}

class AccessDeniedByIDPaciente extends AuthError {
  constructor(pacienteDni) {
    super(401, `Acceso denegado. No tiene permiso para modificar los datos del medico ${pacienteDni}.`);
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
  AccessDeniedByIDMedico,
  AccessDeniedByIDPaciente
};