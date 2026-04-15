import { defineStore } from 'pinia'
import { cuentaPreIntPendientesService } from '@/services/internamiento/cuenta.service'
import { errorAlert } from '@/utils/alert'

export const cuentaPreIntPendientesStore = defineStore('cuenta', {
  state: () => ({
    detalleCuenta: null,
    loading: false,
  }),

  actions: {
    async loadDetalleCuentaPorNumeroCuenta(numeroCuenta) {
      this.loading = true
      try {
        const { data } = await cuentaPreIntPendientesService.getDetalleCuenta(numeroCuenta)
        this.detalleCuenta = data.detalle
      } catch (e) {
        const msg =
          e?.response?.data?.mensaje ||
          e?.response?.data?.msg ||
          e?.message ||
          'Error al obtener preinternamientos pendientes'
        errorAlert(msg)
      } finally {
        this.loading = false
      }
    },
  },
})
