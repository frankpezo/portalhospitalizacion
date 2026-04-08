import api from './api'

export const cieService = {
  getCie() {
    return api.get('/ciediagnostico')
  },
}
