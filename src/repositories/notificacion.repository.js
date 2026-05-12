class NotificacionRepository {
  constructor() {
    this.notificaciones = [];
    this.nextId = 0;
  }

  createNotificacion(notificacion) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newNotificacion = {
          id: String(++this.nextId),
          ...notificacion,
        };
        this.notificaciones.push(newNotificacion);
        resolve(newNotificacion.id);
      }, 500);
    });
  }

  getNotificacionesSinLeer(usuario) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const result = this.notificaciones.filter(
          (n) => n.destinatario === usuario && !n.leida,
        );
        resolve(result);
      }, 500);
    });
  }

  getNotificacionesLeidas(usuario) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const result = this.notificaciones.filter(
          (n) => n.destinatario === usuario && n.leida,
        );
        resolve(result);
      }, 500);
    });
  }

  getNotificacionById(id) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const notif = this.notificaciones.find((n) => n.id === id);
        resolve(notif);
      }, 500);
    });
  }

  updateNotificacion(id, notificacionData) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = this.notificaciones.findIndex((n) => n.id === id);
        if (index === -1) resolve(null);
        this.notificaciones[index] = {
          ...this.notificaciones[index],
          ...notificacionData,
        };
        resolve(this.notificaciones[index]);
      }, 500);
    });
  }

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default NotificacionRepository;
