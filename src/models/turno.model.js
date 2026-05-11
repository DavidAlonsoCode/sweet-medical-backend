import mongoose from 'mongoose';

const turnoSchema = new mongoose.Schema({
    pacienteDni: { type: String, required: true },
    medicoMatricula: { type: String, required: true },
    especialidad: { type: String, required: true },
    practica: { type: String, required: true },
    sede: { type: String, required: true },
    fechaHora: { type: Date, required: true },
    estado: {
        type: String,
        enum: ['RESERVADO', 'CANCELADO', 'REALIZADO'],
        default: 'RESERVADO'
    }
}, { timestamps: true });

const TurnoModel = mongoose.model('Turno', turnoSchema);
export default TurnoModel;