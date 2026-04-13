import { defineStore } from 'pinia'
import { verpreintdiagnosticoService } from '@/services/preinternamiento/verpreintdiagnostico.service'
import { errorAlert, successAlert } from '@/utils/alert'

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

    //Finalizar el preinternamiento
    async finalizarPreinternamiento(idInt, idCtacte) {
      this.loading = true
      try {
        const payload = {
          idInt: String(idInt || ''),
          idCtacte: String(idCtacte || ''),
        }

        const { data } = await verpreintdiagnosticoService.finalizarPreinternamiento(payload)

        if (data.estado !== 'success') {
          throw new Error(data.mensaje || 'No se pudo finalizar el pre internamiento')
        }

        successAlert(data.mensaje || 'Pre internamiento finalizado correctamente')
        this.preintdiagnosticos = []
        this.preintdiagnosticoSelected = null
        return true
      } catch (e) {
        errorAlert(e.response?.data?.mensaje || e.message || 'Error al finalizar pre internamiento')
        return false
      } finally {
        this.loading = false
      }
    },

    //Para eliminar elemento de la tabla
    async eliminarPreintDiagnostico(idInt, idDiag) {
      this.loading = true
      try {
        const { data } = await verpreintdiagnosticoService.eliminarPreintDiagnostico(idInt, idDiag)

        if (data.estado !== 'success') {
          throw new Error(data.mensaje || 'No se pudo eliminar el diagnóstico')
        }

        successAlert(data.mensaje || 'Diagnóstico eliminado correctamente')
        return true
      } catch (e) {
        errorAlert(e.response?.data?.mensaje || e.message || 'Error al eliminar diagnóstico')
        return false
      } finally {
        this.loading = false
      }
    },
  },
})
