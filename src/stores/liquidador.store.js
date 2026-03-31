import { defineStore } from 'pinia'
import { liquidadorService } from '@/services/liquidador.service'
import { errorAlert } from '@/utils/alert'

export const liquidadoresStore = defineStore('liquidadores', {
  state: () => ({
    liquidadores: [],
    liquidadorSelected: null,
    loading: false,
  }),

  actions: {
    async getLiquidador() {
      this.loading = true

      try {
        const { data } = await liquidadorService.getLiquidador()
        this.liquidadores = data.data
      } catch (e) {
        errorAlert(e.message)
      } finally {
        this.loading = false
      }
    },
  },
})
