import TurnoService from '../services/turno.service.js';

class TurnoController {

    constructor({
        turnoService = TurnoService.instance()
    } = {}) {
        this.turnoService = turnoService;
    }

    createTurno(req, res) {
        return this.turnoService.createTurno(req.body) //req.body es lo que se recibe en la request
            .then(id => res.status(201).json({ id })); //express sabe como manejar esta ultima promesa devuelta
    }

    getTurnos(req, res) {
        return this.turnoService.getTurnos()
            .then(turnos => res.status(200).json(turnos));
    }

    getTurnoById(req, res) {
        return this.turnoService.getTurnoById(req.params.id)
            .then(turno => res.status(200).json(turno));
    }

    //Update TODO




    deleteTurno(req, res) {
        return this.turnoService.deleteTurno(req.params.id)
            .then(turno => res.status(200).json(turno));
    }


    static instance() {
        this._instance ||= new this();
        return this._instance;
    }


}

export default TurnoController;