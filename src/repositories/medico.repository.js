import mongoose from 'mongoose';
import MedicoModel from '../models/medico.model.js';
import EspecialidadModel from '../models/especialidad.model.js';
import PracticaModel from '../models/practica.model.js';
import SedeModel from '../models/sede.model.js';
import { FiltroInvalidoError } from '../errors/medico.errors.js'; // Ajustá la ruta

class MedicoRepository {
  constructor() { }

  async getAllMedicos(filtros = {}, page = 1, limit = 10) {
      const skip = (page - 1) * limit;
      const query = { deleted: false };

      // Función auxiliar para validar IDs de MongoDB
      const validarId = (valor, nombreFiltro) => {
          if (!mongoose.Types.ObjectId.isValid(valor)) {
              throw new FiltroInvalidoError(nombreFiltro);
          }
      };

      // --- Lógica de Filtros ---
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

      if (filtros.nombre) {
          query.nombre = new RegExp(filtros.nombre, 'i');
      }

      if (filtros.dia || filtros.inicio || filtros.fin) {
          query.disponibilidades = { $elemMatch: {} };

          if (filtros.dia) query.disponibilidades.$elemMatch.dia = filtros.dia;
          if (filtros.inicio) query.disponibilidades.$elemMatch.inicio = filtros.inicio;
          if (filtros.fin) query.disponibilidades.$elemMatch.fin = filtros.fin;
      }

      // --- Ejecución en Paralelo ---
      // Promise.all permite que la búsqueda y el conteo total se hagan al mismo tiempo
      const [data, totalItems] = await Promise.all([
          MedicoModel.find(query).skip(skip).limit(limit),
          MedicoModel.countDocuments(query)
      ]);

      // --- Respuesta estructurada ---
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

  async getMedicoByMatricula(matricula) {
    return await MedicoModel.findOne({ matricula, deleted: false });
  }

  async createMedico(medicoData) {
    const [espDocs, pracDocs, sedeDocs] = await Promise.all([
      EspecialidadModel.find({ _id: { $in: medicoData.especialidades } }),
      PracticaModel.find({ _id: { $in: medicoData.practicas } }),
      SedeModel.find({ _id: { $in: medicoData.sedes } })
    ]);

    const datosFinales = {
      ...medicoData,
      especialidades: espDocs.map(e => ({
        id: e._id,
        nombre: e.nombre,
        duracionMinutos: e.duracionMinutos,
        costo: e.costo
      })),
      practicas: pracDocs.map(p => ({
        id: p._id,
        nombre: p.nombre,
        duracionMinutos: p.duracionMinutos,
        costo: p.costo
      })),
      sedes: sedeDocs.map(s => ({ id: s._id, nombre: s.nombre }))
    };

    const nuevoMedico = new MedicoModel(datosFinales);
    return await nuevoMedico.save();
  }

  async getMedicoByMatricula(matricula) {
    return await MedicoModel.findOne({ matricula, deleted: false });
  }


  async updateMedicoByMatricula(matricula, medicoUpdateData) {
    return await MedicoModel.findOneAndUpdate(
      { matricula, deleted: false },
      medicoUpdateData,
      { returnDocument: 'after' }
    );
  }

  async deleteMedicoByMatricula(matricula) {
    // Borrado lógico
    return await MedicoModel.findOneAndUpdate(
      { matricula },
      { deleted: true },
      { returnDocument: 'after' }
    );
  }

  async getServicioPorId(tipo, id) {
    const Modelo = tipo === "especialidad" ? EspecialidadModel : PracticaModel;
    return await Modelo.findById(id);
  }
  async getNombreServicio(tipo, id) {
    const Modelo = tipo === "especialidad" ? EspecialidadModel : PracticaModel;
    const doc = await Modelo.findById(id);
    if (!doc) return null;
    return doc.nombre;
  }

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }


}

export default MedicoRepository;