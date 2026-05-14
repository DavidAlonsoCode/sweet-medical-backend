import Notificacion from "../domain/Notificacion.js";
import NotificacionRepository from "../repositories/notificacion.repository.js";
import { NotificacionNotFoundError } from "../errors/notificacion.errors.js";

class NotificacionService {
  constructor({
    notificacionRepository = NotificacionRepository.instance(),
  } = {}) {
    this.notificacionRepository = notificacionRepository;
  }

  createNotificacion(notificacionData) {
    return Promise.resolve().then(() => {
      const nuevaNotificacion = new Notificacion(notificacionData);

      return this.notificacionRepository.createNotificacion(nuevaNotificacion);
    });
  }

  getNotificacionesSinLeer(usuario) {
    return this.notificacionRepository
        .getNotificacionesSinLeer(usuario)
        .then((notificaciones) => notificaciones.map(n => new Notificacion(n)));
  }

  getNotificacionesLeidas(usuario) {
    return this.notificacionRepository
        .getNotificacionesLeidas(usuario)
        .then((notificaciones) => notificaciones.map(n => new Notificacion(n)));
  }

  marcarComoLeida(id) {
    return this.notificacionRepository
      .getNotificacionById(id)
      .then((notificacionData) => {
        if (!notificacionData) throw new NotificacionNotFoundError(id);
        const notificacion = new Notificacion(notificacionData);
        notificacion.marcarComoLeida();

        return this.notificacionRepository.updateNotificacion(id, notificacion);
      });
  }

  static instance() {
    this._instance ||= new this();

    return this._instance;
  }
}

export default NotificacionService;
