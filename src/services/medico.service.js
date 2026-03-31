import api from './api'

export const medicoService = {
  getMedico() {
    return api.get('/medicos')
  },
}
