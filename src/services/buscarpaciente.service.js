import api from './api'

export const buscarpacienteService = {
  buscarpaciente(data) {
    return api.post('/buscarpaciente', data)
  },
}
