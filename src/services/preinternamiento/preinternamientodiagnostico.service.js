import api from '../api'

export const preinternamientodiagnosticoService = {
  registarpreintdiagnostico(data) {
    return api.post('preinternamientodiagnostico', data)
  },
}
