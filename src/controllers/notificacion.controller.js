import NotificacionService from "../services/notificacion.service.js";
import { createNotificacionSchema } from "../validators/notificacionSchema.js";

class NotificacionController {
  constructor({ notificacionService = NotificacionService.instance() } = {}) {
    this.notificacionService = notificacionService;
  }

  createNotificacion(req, res, next) {
  const result = createNotificacionSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({
      error: result.error.issues.map(e =>
        e.code === "invalid_type"
          ? `El campo ${e.path[0]} es obligatorio.`
          : e.message
      ),
    });
  }
  
  return this.notificacionService
    .createNotificacion(result.data)
    .then((id) => res.status(201).json({ id }))
    .catch(next);
}

  getNotificacionesSinLeer(req, res, next) {
    return this.notificacionService
      .getNotificacionesSinLeer(req.params.usuario)
      .then((notificaciones) => res.status(200).json(notificaciones))
      .catch(next);
  }

  getNotificacionesLeidas(req, res, next) {
    return this.notificacionService
      .getNotificacionesLeidas(req.params.usuario)
      .then((notificaciones) => res.status(200).json(notificaciones))
      .catch(next);
  }

  marcarComoLeida(req, res, next) {
    return this.notificacionService
      .marcarComoLeida(req.params.id)
      .then((notificacion) => res.status(200).json(notificacion))
      .catch(next);
  }

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default NotificacionController;
