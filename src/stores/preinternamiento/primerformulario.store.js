import { defineStore } from 'pinia'
import { primerformularioService } from '@/services/preinternamiento/primerformulario.service'
import { errorAlert, successAlert } from '@/utils/alert'

export const primerformularioStore = defineStore('primerformulario', {
  state: () => ({
    loading: false,
    idIntGenerado: null,
    ultimoResultado: null,
  }),
  actions: {
    async registrarPrimerFormulario(payload) {
      this.loading = true

      try {
        const { data } = await primerformularioService.registrarPrimerFormulario(payload)

        if (data.estado !== 'success') {
          throw new Error(data.mensaje || 'No se puede registrar')
        }

        this.idIntGenerado = data.idInt
        this.ultimoResultado = data

        successAlert(data.mensaje || 'Registro realizado correctamente')
        return data
      } catch (e) {
        const mensaje = e.response?.data?.mensaje || e.message || 'Error al registrar'
        errorAlert(mensaje)
      } finally {
        this.loading = false
      }
    },
  },
})
