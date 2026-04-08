import { defineStore } from 'pinia'
import { cieService } from '@/services/ciediagnostico.service'
import { errorAlert } from '@/utils/alert'

export const ciesStore = defineStore('cies', {
  state: () => ({
    cies: [],
    cieSelected: null,
    loading: false,
  }),

  actions: {
    async getCie() {
      this.loading = true

      try {
        const { data } = await cieService.getCie()
        this.cies = data.data
      } catch (e) {
        errorAlert(e.message)
      } finally {
        this.loading = false
      }
    },
  },
})
