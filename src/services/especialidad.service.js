import api from './api'

export const especialidadService = {
  getEspecialidad() {
    return api.get('/especialidades')
  },
}
