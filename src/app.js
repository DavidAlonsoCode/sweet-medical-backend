//import './extensions.js';
import express from 'express';
//import cors from 'cors';
//import { z } from "zod";

import medicoRoutes from './routes/medico.router.js';
import turnoRoutes from './routes/turno.router.js';
//import errorHandler from './middlewares/error.handler.middleware.js';
//import pageNotFoundHandler from './middlewares/page.not.found.middleware.js';

const app = express();

/*
* app.use() hace un middleware, cada vez que llega una request le pregunta a
* lo de adentro del parentesis si sabe que hacer con lo recibido
* */
app.use(express.json());
//app.use(cors());

app.use(medicoRoutes);
app.use(turnoRoutes);
//app.use(errorHandler);
//app.use(pageNotFoundHandler);

app.get("/healthcheck", (req, res) => {
    res.json({
        status: "App ejecutando correctamente :)",
    })
});

export default app;