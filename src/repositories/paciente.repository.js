import PacienteModel from '../models/paciente.model.js';
import ObraSocialModel from '../models/obraSocial.model.js';

class PacienteRepository {
    constructor() { }

    async getAllPacientes(filtros = {}) {
        // Solo traemos los que no están borrados
        return await PacienteModel.find({ ...filtros, deleted: false });
    }

    async getPacienteByDni(dni) {
        return await PacienteModel.findOne({ dni, deleted: false });
    }

    async createPaciente(pacienteData) {
        const osDoc = await ObraSocialModel.findById(pacienteData.obraSocial);

        const datosFinales = {
            ...pacienteData,
            obraSocial: {
                id: osDoc._id,
                nombre: osDoc.nombre
            }
        };

        const nuevoPaciente = new PacienteModel(datosFinales);
        return await nuevoPaciente.save();
    }

    async updatePacienteByDni(dni, pacienteUpdateData) {
        return await PacienteModel.findOneAndUpdate(
            { dni, deleted: false },
            pacienteUpdateData,
            { returnDocument: 'after' }
        );
    }

    async deletePacienteByDni(dni) {
        // Borrado logico: Actualizamos el flag
        return await PacienteModel.findOneAndUpdate(
            { dni },
            { deleted: true },
            { returnDocument: 'after' }
        );
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default PacienteRepository;