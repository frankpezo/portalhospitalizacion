import api from '../api'

export const primerformularioService = {
  registrarPrimerFormulario(data) {
    return api.post('registerhopsintcompleto', data)
  },
}
