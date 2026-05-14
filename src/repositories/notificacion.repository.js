import NotificacionModel from '../models/notificacion.model.js';

class NotificacionRepository {
  constructor() { }

    async createNotificacion(notificacionData) {
        const nuevaNotificacion = new NotificacionModel(notificacionData);
        const guardada = await nuevaNotificacion.save();
        return guardada._id;
    }

    async getNotificacionesSinLeer(usuario) {
        return await NotificacionModel.find({ destinatario: usuario, leida: false });
    }

    async getNotificacionesLeidas(usuario) {
        return await NotificacionModel.find({ destinatario: usuario, leida: true });
    }

    async getNotificacionById(id) {
        return await NotificacionModel.findById(id);
    }

    async updateNotificacion(id, notificacionData) {
        return await NotificacionModel.findByIdAndUpdate(
            id,
            notificacionData,
            { returnDocument: 'after' }
        );
    }

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default NotificacionRepository;
