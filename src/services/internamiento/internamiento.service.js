import api from '../api'

export const internamientoService = {
  //Pre internamiento pendientes
  getPreintPendientes() {
    return api.get('/internamiento/preintpendientes')
  },
}
