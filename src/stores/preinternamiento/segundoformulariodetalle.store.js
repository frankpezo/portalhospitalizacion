import { defineStore } from 'pinia'
import { segundoformulariodetalleService } from '@/services/preinternamiento/segundoformulariodetalle.service'
import { errorAlert } from '@/utils/alert'

export const segundoformulariodetalleStore = defineStore('segundoformulariodetalle', {
  state: () => ({
    loading: false,
    detalle: null,
  }),

  actions: {
    async obtenerDetalleSegundoFormulario(idInt) {
      this.loading = true

      try {
        const { data } = await segundoformulariodetalleService.obtenerDetalleSegundoFormulario({
          idInt,
        })

        if (data.estado !== 'success') {
          throw new Error(data.mensaje || 'No se pudo obtener el detalle')
        }

        this.detalle = data.detalle
        return data.detalle
      } catch (e) {
        errorAlert(e.response?.data?.mensaje || e.message || 'Error al obtener detalle')
        this.detalle = null
      } finally {
        this.loading = false
      }
    },
  },
})
