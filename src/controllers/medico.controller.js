import MedicoService from '../services/medico.service.js';

class MedicoController {

    constructor({
        medicoService = MedicoService.instance()
    } = {}) {
        this.medicoService = medicoService;
    }


    createMedico(req, res, next) {
        return this.medicoService.createMedico(req.body) //req.body es lo que se recibe en la request
            .then(id => res.status(201).json({ id })) //express sabe como manejar esta ultima promesa devuelta
            .catch(next); // Si falla el Domain o el Service, cae en errorHandler
    }


    getMedicos(req, res, next) {
        return this.medicoService.getMedicos()
            .then(medicos => res.status(200).json(medicos))
            .catch(next); // Si falla el Domain o el Service, cae en errorHandler
    }

    getMedicoByMatricula(req, res, next) {
        return this.medicoService.getMedicoByMatricula(req.params.matricula)
            .then(medico => res.status(200).json(medico))
            .catch(next); // Si falla el Domain o el Service, cae en errorHandler
    }


    updateMedicoByMatricula(req, res, next) {
        return this.medicoService.updateMedicoByMatricula(req.params.matricula, req.body)
            .then(medico => res.status(200).json(medico))
            .catch(next); // Si falla el Domain o el Service, cae en errorHandler
    }


    deleteMedicoByMatricula(req, res, next) {
        return this.medicoService.deleteMedicoByMatricula(req.params.matricula)
            .then(() => res.status(204)) //No content - borrado con exito
            .catch(next); // Si falla el Domain o el Service, cae en errorHandler
    }


    static instance() {
        this._instance ||= new this(); //Asigna a this._instance un new this() solo si this._instance es "falsy"
        // falsy es --> falso, null, undefined, 0 , "" , NaN
        return this._instance;
    }
}

export default MedicoController;

