//import './extensions.js';
import express from 'express';
//import cors from 'cors';
//import { z } from "zod";

import medicoRoutes from './routes/medico.router.js';
//import { errorHandler } from './middlewares/error.handler.middleware.js';
//import { pageNotFoundHandler } from './middlewares/page.not.found.middleware.js';

const app = express();

app.use(express.json());
//app.use(cors());

app.use(medicoRoutes);
//app.use(errorHandler);
//app.use(pageNotFoundHandler);

export default app;

app.get("/healthcheck", (req, res) => {
    res.json({
        status: "App ejecutando correctamente :)",
    })
});