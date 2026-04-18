import MedicoService from '../services/medico.service.js';

class MedicoController {

    constructor({
        medicoService = MedicoService.instance()
    } = {}) {
        this.medicoService = medicoService;
    }

    // Lo que tiene ".then()" devuelve una promesa, por ende todos los metodos con este formato devuelven una promesa
    // No solo eso, sino que then tambien devuelve una promesa (esto para poder encadenar then muchas veces)
    createMedico(req, res) {
        return this.medicoService.createMedico(req.body) //req.body es lo que se recibe en la request
            .then(id => res.status(201).json({ id })); //express sabe como manejar esta ultima promesa devuelta
    }


    getMedicos(req, res) {
        return this.medicoService.getMedicos()
            .then(medicos => res.status(200).json(medicos));
        //falta catch, y pasar la funcion de error en parametro next (en medico.router.js)
        /*
        * La linea ".then(medicos => res.status(200).json(medicos));" significa: Cuando lleguen los
        * medicos pedidos (desde "getMedicos()"), retornar codigo 200 y el json con los medicos obtenidos
        * */
    }

    getMedicoByMatricula(req, res) {
        return this.medicoService.getMedicoByMatricula(req.params.matricula)
            .then(medico => res.status(200).json(medico));
    }


    updateMedicoByMatricula(req, res) {
        return this.medicoService.updateMedicoByMatricula(req.params.matricula, req.body)
            .then(medico => res.status(200).json(medico));
    }


    deleteMedicoByMatricula(req, res) {
        return this.medicoService.deleteMedicoByMatricula(req.params.matricula)
            .then(medico => res.status(200).json(medico));
    }


    static instance() {
        this._instance ||= new this(); //Asigna a this._instance un new this() solo si this._instance es "falsy"
                                        // falsy es --> falso, null, undefined, 0 , "" , NaN
        return this._instance;
    }
}

export default MedicoController;

