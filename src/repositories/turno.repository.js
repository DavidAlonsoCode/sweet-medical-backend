import TurnoModel from '../models/turno.model.js';
import EspecialidadModel from '../models/especialidad.model.js';
import PracticaModel from '../models/practica.model.js';
import SedeModel from '../models/sede.model.js';

class TurnoRepository {
  constructor() { }

  async getAllTurnos(filtros = {}, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const query = filtros.estado ? {} : { estado: { $ne: 'CANCELADO' } };

    for (const [key, value] of Object.entries(filtros)) {
      if (key === 'page' || key === 'limit' || value === undefined || value === '') continue;

      switch (key) {
        case 'fechaDesde':
          query.fechaHora = { ...query.fechaHora, $gte: new Date(value) };
          break;
        case 'fechaHasta':
          query.fechaHora = { ...query.fechaHora, $lte: new Date(value) };
          break;

        case 'practica':
        case 'especialidad':
        case 'sede':
          query[`${key}.id`] = value;
          break;

        case 'pacienteDni':
        case 'medicoMatricula':
        case 'estado':
        case '_id':
          query[key] = value;
          break;

        default:
          query[key] = value;
          break;
      }
    }

    // 3. Ejecución en paralelo con paginación
    const [data, totalItems] = await Promise.all([
      TurnoModel.find(query).skip(skip).limit(limit),
      TurnoModel.countDocuments(query)
    ]);

    // 4. Respuesta estructurada
    return {
      data,
      meta: {
        totalItems,
        itemsPerPage: Number(limit),
        currentPage: Number(page),
        totalPages: Math.ceil(totalItems / limit)
      }
    };
  }

  async getTurnoById(id) {
    // Un turno cancelado no debería recuperarse por ID en flujo normal
    return await TurnoModel.findOne({ _id: id, estado: { $ne: 'CANCELADO' } });
  }

  async createTurno(turnoData) {
    const [espDoc, pracDoc, sedeDoc] = await Promise.all([
      turnoData.especialidad ? EspecialidadModel.findById(turnoData.especialidad) : null,
      turnoData.practica ? PracticaModel.findById(turnoData.practica) : null,
      SedeModel.findById(turnoData.sede)
    ]);

    if (!sedeDoc) throw new Error(`La sede con ID ${turnoData.sede} no existe.`);

    const datosFinales = {
      ...turnoData,
      especialidad: espDoc ? { id: espDoc._id, nombre: espDoc.nombre } : null,
      practica: pracDoc ? { id: pracDoc._id, nombre: pracDoc.nombre } : null,
      sede: { id: sedeDoc._id, nombre: sedeDoc.nombre }
    };

    const nuevoTurno = new TurnoModel(datosFinales);
    return await nuevoTurno.save();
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