import { defineStore } from 'pinia'
import { edicionInternamientoService } from '@/services/internamiento/edicionInternamiento.service'
import { errorAlert } from '@/utils/alert'

export const edicionInternamientoStore = defineStore('edicioninternamientos', {
  state: () => ({
    edicioninternamientos: [],
    edicionInternamientoSelected: null,
    loading: false,
  }),

  actions: {
    async loadEdicionInfoInternamiento(idInt) {
      this.loading = true
      try {
        const { data } = await edicionInternamientoService.getShowInfoIntApi(idInt)
        this.edicionInternamientoSelected = data?.data?.[0] || null
      } catch (e) {
        const msg =
          e?.response?.data?.mensaje ||
          e?.response?.data?.msg ||
          e?.message ||
          'No se puede mostrar detalle cuenta'
        errorAlert(msg)
      } finally {
        this.loading = false
      }
    },
  },
})
