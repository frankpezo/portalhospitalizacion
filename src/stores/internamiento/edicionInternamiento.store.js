import { defineStore } from 'pinia'
import { edicionInternamientoService } from '@/services/internamiento/edicionInternamiento.service'
import { successAlert, errorAlert } from '@/utils/alert'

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

    async updateEdicionInfoInternamiento(payload) {
      this.loading = true

      try {
        const { data } = await edicionInternamientoService.updateInfoIntApi(payload)

        if (data.estado !== 'success') {
          throw new Error(data.mensaje || 'No se puede registrar')
        }

        successAlert(data.mensaje || 'Se actualizaron los datos correctamente')
        return data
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
