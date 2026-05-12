import mongoose from 'mongoose';

const practicaSchema = new mongoose.Schema({
  nombre: { type: String, required: true, unique: true },
  duracionMinutos: { type: Number, default: 30 },
  especialidad: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Especialidad',
    required: true
  }
});

const PracticaModel = mongoose.model('Practica', practicaSchema);
export default PracticaModel;