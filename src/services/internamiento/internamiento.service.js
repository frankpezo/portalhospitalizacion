import api from '../api'

export const internamientoService = {
  //Pre internamiento pendientes
  getPreintPendientes() {
    return api.get('/internamiento/preintpendientes')
  },

  getDetalleInternamiento(idint) {
    return api.get(`/detalleinterhabitacion/${idint}`)
  },

  //FORMULARIO INTERNAMIENTO PREVIO
  postRegistrarHospIntHabApi(formData) {
    return api.post('/registrarhospinthab', formData)
  },

  updateHospIntApi(formData) {
    return api.put('/actualizarhospintcompleto', formData)
  },

  //FINALIZAR INTERNAMIENTO
  postFinalizarInternamientoApi(payload) {
    return api.post(`/finalizarinternamiento`, payload)
  },

  // TAB 2 ---  BUSCAR INTERNAMIETNO
  postBuscarModoPacienteApi(formData) {
    return api.post('/buscarintmodopaciente', formData)
  },

  postBuscarModoCuentaApi(formData) {
    return api.post(`/buscarintmodocuenta`, formData)
  },

  getDetalleCuentaCtacteApi(id) {
    return api.get(`/cuentadetallectacte/${id}`)
  },

  getDetalleInternamientoByIdIntApi(id) {
    return api.get(`/detallecuentainternamientoid/${id}`)
  },

  getDetalleDiagnosticoByIdIntApi(id) {
    return api.get(`/detallediagnosticoint/${id}`)
  },
}
