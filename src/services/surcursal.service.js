import api from './api'

export const sucursalService = {
  getSucursal() {
    return api.get('/sucursal')
  },
}
