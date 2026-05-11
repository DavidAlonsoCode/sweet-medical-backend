import mongoose from 'mongoose';

const especialidadSchema = new mongoose.Schema({
    nombre: { type: String, required: true, unique: true },
    duracionMinutos: { type: Number, default: 30 }
});

const EspecialidadModel = mongoose.model('Especialidad', especialidadSchema);
export default EspecialidadModel;