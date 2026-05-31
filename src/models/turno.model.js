import mongoose from 'mongoose';

const turnoSchema = new mongoose.Schema({
    pacienteDni: { type: String, required: true },
    medicoMatricula: { type: String, required: true },

    practica: {
        _id: false,
        id: { type: mongoose.Schema.Types.ObjectId, ref: 'Practica' },
        nombre: String
    },

    especialidad: {
        _id: false,
        id: { type: mongoose.Schema.Types.ObjectId, ref: 'Especialidad', required: true },
        nombre: { type: String, required: true }
    },

    sede: {
        _id: false,
        id: { type: mongoose.Schema.Types.ObjectId, ref: 'Sede', required: true },
        nombre: { type: String, required: true }
    },

    fechaHora: { type: Date, required: true },
    estado: {
        type: String,
        enum: ['RESERVADO', 'CANCELADO', 'REALIZADO'],
        default: 'RESERVADO'
    }
}, { timestamps: true });

const TurnoModel = mongoose.model('Turno', turnoSchema);
export default TurnoModel;