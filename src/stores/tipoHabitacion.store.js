import { defineStore } from 'pinia'
import { tipohabitacionService } from '@/services/tipoHabitacion.service'
import { errorAlert } from '@/utils/alert'

export const tipohabitacionesStore = defineStore('habitaciones', {
  state: () => ({
    habitaciones: [],
    habitacionSelected: null,
    loading: false,
  }),

  actions: {
    async loadTipoHabitacion() {
      this.loading = true

      try {
        const { data } = await tipohabitacionService.getTipoHabitacion()
        this.habitaciones = data.data
      } catch (e) {
        const mensaje =
          e.response?.data?.mensaje || e.message || 'Error al mostrar tipo de habtación'
        errorAlert(mensaje)
      } finally {
        this.loading = false
      }
    },
  },
})
