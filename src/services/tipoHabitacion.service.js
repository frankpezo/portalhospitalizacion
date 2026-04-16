import api from './api'

export const tipohabitacionService = {
  getTipoHabitacion() {
    return api.get('/tipohabitacioninternamiento')
  },
}
