import MedicoService from "../services/medico.service.js";

class MedicoController {
  constructor({ medicoService = MedicoService.instance() } = {}) {
    this.medicoService = medicoService;
  }

  createMedico(req, res, next) {
    return this.medicoService
      .createMedico(req.body)
      .then((id) => res.status(201).json({ id }))
      .catch(next);
  }

  getMedicos(req, res, next) {
    return this.medicoService
      .getMedicos(req.query) //Especialidad(str), Práctica(str)
      .then((medicos) => res.status(200).json(medicos))
      .catch(next);
  }

  getMedicoByMatricula(req, res, next) {
    return this.medicoService
      .getMedicoByMatricula(req.params.matricula)
      .then((medico) => res.status(200).json(medico))
      .catch(next);
  }

  updateMedicoByMatricula(req, res, next) {
    return this.medicoService
      .updateMedicoByMatricula(req.params.matricula, req.body)
      .then((medico) => res.status(200).json(medico))
      .catch(next);
  }

  deleteMedicoByMatricula(req, res, next) {
    return this.medicoService
      .deleteMedicoByMatricula(req.params.matricula)
      .then(() => res.status(204).send())
      .catch(next);
  }


  getDisponibilidades(req, res, next) {
    return this.medicoService.getDisponibilidadesByMatricula(req.params.matricula)
      .then((disponibilidades) => res.status(200).json(disponibilidades))
      .catch(next);
  }

    addDisponibilidad(req, res, next) {
        return this.medicoService.addDisponibilidadToMedico(req.params.matricula, req.body)
            .then((nuevaDisp) => {
                // Devuelvo un 201 (Creado) con el objeto que mandó el service
                res.status(201).json({
                    message: "Disponibilidad agregada correctamente",
                    disponibilidad: nuevaDisp
                });
            })
            .catch(next);
    }

  updateDisponibilidad(req, res, next) {
    return this.medicoService.updateDisponibilidad(req.params.matricula, req.params.idDisp, req.body)
      .then(() => res.status(204).send())
      .catch(next);
  }

  deleteDisponibilidad(req, res, next) {
    return this.medicoService.deleteDisponibilidad(req.params.matricula, req.params.idDisp)
      .then(() => res.status(204).send())
      .catch(next);
  }

  addServicio(req, res, next) {
    const { matricula } = req.params;
    // req.body trae: { tipo, nombre, duracionMinutos }
    return this.medicoService.addServicioToMedico(matricula, req.body)
      .then((id) => res.status(201).json({ id }))
      .catch(next);
  }

  updateServicio(req, res, next) {
    const { matricula, idServicio } = req.params;
    return this.medicoService.updateServicioMedico(matricula, idServicio, req.body)
      .then(() => res.status(204).send())
      .catch(next);
  }

  deleteServicio(req, res, next) {
    const { matricula, idServicio } = req.params;
    const { tipo } = req.query;
    return this.medicoService.deleteServicioMedico(matricula, idServicio, tipo)
      .then(() => res.status(204).send())
      .catch(next);
  }

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default MedicoController;
