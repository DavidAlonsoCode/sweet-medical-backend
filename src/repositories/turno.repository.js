import TurnoModel from '../models/turno.model.js';

class TurnoRepository {
  constructor() { }

  async getAllTurnos(filtros = {}) {
    // Filtramos para NO traer los cancelados
    const query = { ...filtros, estado: { $ne: 'CANCELADO' } };

    if (filtros.fechaDesde || filtros.fechaHasta) {
      query.fechaHora = {};
      if (filtros.fechaDesde) query.fechaHora.$gte = new Date(filtros.fechaDesde);
      if (filtros.fechaHasta) query.fechaHora.$lte = new Date(filtros.fechaHasta);
      delete query.fechaDesde;
      delete query.fechaHasta;
    }

    return await TurnoModel.find(query);
  }

  async getTurnoById(id) {
    // Un turno cancelado no debería recuperarse por ID en flujo normal
    return await TurnoModel.findOne({ _id: id, estado: { $ne: 'CANCELADO' } });
  }

  async createTurno(turnoData) {
    return await new TurnoModel(turnoData).save();
  }

  async updateTurnoById(id, turnoUpdateData) {
    return await TurnoModel.findOneAndUpdate(
      { _id: id, estado: { $ne: 'CANCELADO' } },
      turnoUpdateData,
      { returnDocument: 'after' }
    );
  }

  async deleteTurnoById(id) {
    // Borrado lógico: solo cambiamos el estado
    return await TurnoModel.findOneAndUpdate(
      { _id: id },
      { estado: 'CANCELADO' },
      { returnDocument: 'after' }
    );
  }

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default TurnoRepository;