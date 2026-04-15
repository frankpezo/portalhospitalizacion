import api from '../api'

export const cuentaPreIntPendientesService = {
  //Obetenemos el id_ctacte por id_int
  getIdCtacteByIdInt(idInt) {
    return api.get(`/cuentaporinternamiento/${idInt}`)
  },

  //Obtener detalle de cuenta por número de cuenta
  getDetalleCuenta(numeroCuenta) {
    return api.post('/buscarpaciente', {
      modo: 'CUENTA',
      numeroCuenta,
    })
  },
}
