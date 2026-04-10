import api from '../api'

export const verpreintdiagnosticoService = {
  getpreintdiagnosticoById(idInt) {
    return api.get(`/verpreintodiagnostico/${idInt}`)
  },
}
