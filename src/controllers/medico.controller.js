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
      .getMedicos()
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
      .then(() => res.status(204))
      .catch(next);
  }

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default MedicoController;
