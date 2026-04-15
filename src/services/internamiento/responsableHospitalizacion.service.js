import api from '../api'

export const responsableHospitalizacionService = {
  async getResponsablePorInternamiento(idInt) {
    return api.get(`/hosprespint/${idInt}`)
  },
}
