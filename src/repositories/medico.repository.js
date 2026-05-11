import MedicoModel from '../models/medico.model.js';
import EspecialidadModel from '../models/especialidad.model.js';
import PracticaModel from '../models/practica.model.js';
import SedeModel from '../models/sede.model.js';

class MedicoRepository {
  constructor() { }

  async getAllMedicos(filtros = {}) {
    return await MedicoModel.find({ ...filtros, deleted: false });
  }

  async getMedicoByMatricula(matricula) {
    return await MedicoModel.findOne({ matricula, deleted: false });
  }

  async createMedico(medicoData) {
    // 1. El repositorio se encarga de buscar los nombres reales
    // antes de realizar la inserción física en Mongo.
    const [espDocs, pracDocs, sedeDocs] = await Promise.all([
      EspecialidadModel.find({ _id: { $in: medicoData.especialidades } }),
      PracticaModel.find({ _id: { $in: medicoData.practicas } }),
      SedeModel.find({ _id: { $in: medicoData.sedes } })
    ]);

    // 2. Mapeamos los datos al formato desnormalizado (ID + Nombre)
    const datosFinales = {
      ...medicoData,
      especialidades: espDocs.map(e => ({ id: e._id, nombre: e.nombre })),
      practicas: pracDocs.map(p => ({ id: p._id, nombre: p.nombre })),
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

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default MedicoRepository;