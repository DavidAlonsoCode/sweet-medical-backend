import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectionString = process.env.MONGO_URI || 'mongodb+srv://root:12345@cluster0.orjkrgi.mongodb.net/gestion_turnos_db?appName=Cluster0';

export const connectDB = async () => {
    try {
        await mongoose.connect(connectionString);
        console.log('MongoDB conectado exitosamente');
    } catch (error) {
        console.error('Error conectando a MongoDB:', error.message);
        process.exit(1);
    }
};