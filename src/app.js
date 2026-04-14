//import './extensions.js';
import express from 'express';
//import cors from 'cors';
//import { z } from "zod";

//import userRoutes from './routes/user.router.js';
//import { errorHandler } from './middlewares/error.handler.middleware.js';
//import { pageNotFoundHandler } from './middlewares/page.not.found.middleware.js';

const app = express();

app.use(express.json());
//app.use(cors());

//app.use(userRoutes);
//app.use(errorHandler);
//app.use(pageNotFoundHandler);

export default app;

app.get("/healthcheck", (req, res) => {
    res.json({
        status: "App ejecutando correctamente :)",
    })
});


/*

app.get(PATH_PRODUCTOS_V1, (req, res) => {
    const precioMenorQue = req.query.precio_lt

    if (!precioMenorQue) {
        res.json(productos);
    }
    res.json(productos.filter(p => p.precioBase <= precioMenorQue));
});
app.get(PATH_PRODUCTOS_V1 + "/:id", (req, res) => {
    const id = req.params.id;
    const producto = productos[id];
    if (!producto) {
        res.status(404);
        return;
    }
    res.json(producto);
});
app.post(PATH_PRODUCTOS_V1, (req, res) => {
    const body = req.body;
    const result = productSchema.safeParse(body)
    if (result.error) {
        res.status(400);
        res.json(result.error.issues);
    }

    const nuevoProducto = result.data;

    const productoExistente = productos.find(
        (p) =>
            p.nombre === nuevoProducto.nombre &&
            p.categoria === nuevoProducto.categoria,
    );

    if (productoExistente) {
        res.status(409);
        res.json({
            error: "Producto existente",
        });
    }

    productos.push(nuevoProducto);
    res.status(201);
    res.json(nuevoProducto);
})
    
*/