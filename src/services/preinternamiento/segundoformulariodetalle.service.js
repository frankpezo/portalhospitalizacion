import api from '../api'

export const segundoformulariodetalleService = {
  obtenerDetalleSegundoFormulario(data) {
    return api.post('preinternamientodetalle', data)
  },
}
