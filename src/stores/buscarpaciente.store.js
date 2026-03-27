import { defineStore } from 'pinia'
import { buscarpacienteService } from '@/services/buscarpaciente.service'
import { errorAlert } from '@/utils/alert'

export const buscarPacienteStore = defineStore('buscarPaciente', {
  state: () => ({
    pacientes: [],
    total: 0,
    loading: false,
  }),

  actions: {
    async buscarpaciente(form) {
      this.loading = true

      try {
        const { data } = await buscarpacienteService.buscarpaciente(form)
        this.pacientes = Array.isArray(data.pacientes) ? data.pacientes : []
      } catch (e) {
        errorAlert(e)
        this.pacientes = []
      } finally {
        this.loading = false
      }
    },
  },
})
