import api from '../api'

export const verpreintdiagnosticoService = {
  getpreintdiagnosticoById(idInt) {
    return api.get(`/verpreintodiagnostico/${idInt}`)
  },

  finalizarPreinternamiento(payload) {
    return api.post('/finalizarpreinternamiento', payload)
  },

  eliminarPreintDiagnostico(idInt, idDiag) {
    return api.delete(`/eliminarpreintdiagnostico/${idInt}/${idDiag}`)
  },
}
