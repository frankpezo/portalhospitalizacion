import api from './api'

export const liquidadorService = {
  getLiquidador() {
    return api.get('/liquidador')
  },
}
