import express from "express";
import medicoRouter from "./medico.router.js";
import turnoRouter from "./turno.router.js";
import pacienteRouter from "./paciente.router.js";

const router = express.Router();

router.use("/medicos", medicoRouter);
router.use("/turnos", turnoRouter);
router.use("/pacientes", pacienteRouter);

export default router;
