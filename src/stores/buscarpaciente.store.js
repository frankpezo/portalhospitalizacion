import { defineStore } from 'pinia'
import { buscarpacienteService } from '@/services/buscarpaciente.service'
import { successAlert, errorAlert, preventAlert } from '@/utils/alert'

export const buscarPacienteStore = defineStore('buscarPaciente', {
  state: () => ({
    pacientes: [],
    total: 0,
    loading: false,
    detalle: null,
  }),

  actions: {
    async buscarpaciente(form) {
      this.loading = true

      try {
        const { data } = await buscarpacienteService.buscarpaciente(form)
        this.pacientes = Array.isArray(data.pacientes) ? data.pacientes : []
        this.detalle = data.detalle || null

        if (data.mensaje) {
          if (data.estado === 'success') {
            successAlert(data.mensaje)
          } else if (data.estado === 'alert') {
            preventAlert(data.mensaje)
          } else {
            errorAlert(data.mensaje)
          }
        }
      } catch (e) {
        errorAlert(e)
        this.pacientes = []
        this.detalle = null
      } finally {
        this.loading = false
      }
    },
  },
})
