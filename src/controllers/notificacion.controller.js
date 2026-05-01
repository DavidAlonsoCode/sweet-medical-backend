import NotificacionService from "../services/notificacion.service.js";

class NotificacionController {
  constructor({ notificacionService = NotificacionService.instance() } = {}) {
    this.notificacionService = notificacionService;
  }

  createNotificacion(req, res, next) {
    return this.notificacionService
      .createNotificacion(req.body)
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
