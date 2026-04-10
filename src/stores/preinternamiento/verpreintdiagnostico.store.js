import { defineStore } from 'pinia'
import { verpreintdiagnosticoService } from '@/services/preinternamiento/verpreintdiagnostico.service'
import { errorAlert } from '@/utils/alert'

export const verpreintdiagnosticoStore = defineStore('preintdiagnosticos', {
  state: () => ({
    preintdiagnosticos: [],
    preintdiagnosticoSelected: null,
    loading: false,
  }),

  actions: {
    async getpreintdiagnostico(idInt) {
      this.loading = true

      try {
        const { data } = await verpreintdiagnosticoService.getpreintdiagnosticoById(idInt)

        if (data.estado !== 'success') {
          throw new Error(data.mensaje || 'No se pudieron obtener los diagnósticos')
        }

        this.preintdiagnosticos = Array.isArray(data.diagnosticos) ? data.diagnosticos : []
        return data.diagnosticos
      } catch (e) {
        errorAlert(e.response?.data?.mensaje || e.message || 'Error al obtener diagnósticos')
        this.preintdiagnosticos = []
        return []
      } finally {
        this.loading = false
      }
    },
  },
})
