import api from '../api'

export const edicionInternamientoService = {
  //Traer datos
  getShowInfoIntApi(idInt) {
    return api.get(`/showinforinternamiento/${idInt}`)
  },
}
