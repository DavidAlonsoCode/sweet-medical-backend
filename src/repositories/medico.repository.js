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

  async createTurno(turnoData) {
    const [espDoc, pracDoc, sedeDoc] = await Promise.all([
      turnoData.especialidad ? EspecialidadModel.findById(turnoData.especialidad) : null,
      turnoData.practica ? PracticaModel.findById(turnoData.practica) : null,
      SedeModel.findById(turnoData.sede)
    ]);

    const datosFinales = {
      ...turnoData,
      especialidad: espDoc ? { id: espDoc._id, nombre: espDoc.nombre } : null,
      practica: pracDoc ? { id: pracDoc._id, nombre: pracDoc.nombre } : null,
      sede: { id: sedeDoc._id, nombre: sedeDoc.nombre }
    };

    const nuevoTurno = new TurnoModel(datosFinales);
    return await nuevoTurno.save();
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