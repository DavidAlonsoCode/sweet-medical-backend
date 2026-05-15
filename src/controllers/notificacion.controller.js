import NotificacionService from "../services/notificacion.service.js";
import { createNotificacionSchema } from "../validators/notificacionSchema.js";

class NotificacionController {
  constructor({ notificacionService = NotificacionService.instance() } = {}) {
    this.notificacionService = notificacionService;
  }

  async createNotificacion(req, res, next) {
    try {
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

      const nuevaNotificacion = await this.notificacionService.createNotificacion(result.data);
      return res.status(201).json(nuevaNotificacion);
    } catch (error) {
      next(error);
    }
  }

  async getAllNotificaciones(req, res, next) {
    try {
      // Extraemos page y limit, y agrupamos el resto en 'filtros'
      const { page = 1, limit = 10, ...filtros } = req.query;

      const result = await this.notificacionService.getAllNotificaciones(filtros, page, limit);

      return res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  }

  async updateNotificacion(req, res, next) {
    try {
      const id = req.params.id;
      const updateData = req.body;

      const notificacionActualizada = await this.notificacionService.updateNotificacion(id, updateData);

      return res.status(200).json(notificacionActualizada);
    } catch (error) {
      next(error);
    }
  }

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default NotificacionController;