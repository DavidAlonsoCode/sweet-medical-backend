import TurnoModel from '../models/turno.model.js';
import EspecialidadModel from '../models/especialidad.model.js';
import PracticaModel from '../models/practica.model.js';
import SedeModel from '../models/sede.model.js';

class TurnoRepository {
  constructor() { }

  async getAllTurnos(filtros = {}, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    // filtro para NO traer los cancelados
    const query = { estado: { $ne: 'CANCELADO' } };

    if (filtros.especialidades) {
      validarId(filtros.especialidades, 'especialidades');
      query['especialidades.id'] = filtros.especialidades;
    }

    if (filtros.practicas) {
      validarId(filtros.practicas, 'practicas');
      query['practicas.id'] = filtros.practicas;
    }

    if (filtros.sedes) {
      validarId(filtros.sedes, 'sedes');
      query['sedes.id'] = filtros.sedes;
    }

    // lógica para rangos de fechas
    if (filtros.fechaDesde || filtros.fechaHasta) {
      query.fechaHora = {};
      if (filtros.fechaDesde) query.fechaHora.$gte = new Date(filtros.fechaDesde);
      if (filtros.fechaHasta) query.fechaHora.$lte = new Date(filtros.fechaHasta);
      delete query.fechaDesde;
      delete query.fechaHasta;
    }

    // ejecución en paralelo con paginación
    const [data, totalItems] = await Promise.all([
      TurnoModel.find(query).skip(skip).limit(limit),
      TurnoModel.countDocuments(query)
    ]);

    // Devolvemos la estructura estándar
    return {
      data,
      meta: {
        totalItems,
        itemsPerPage: limit,
        currentPage: page,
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