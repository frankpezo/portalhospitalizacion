import { defineStore } from 'pinia'
import { sucursalService } from '@/services/surcursal.service'
import { errorAlert } from '@/utils/alert'

export const sucursalesStore = defineStore('sucursales', {
  state: () => ({
    sucursales: [],
    sucursalSelected: null,
    loading: false,
  }),

  actions: {
    async getSucursal() {
      this.loading = true

      try {
        const { data } = await sucursalService.getSucursal()
        this.sucursales = data.data
      } catch (e) {
        errorAlert(e.message)
      } finally {
        this.loading = false
      }
    },
  },
})
