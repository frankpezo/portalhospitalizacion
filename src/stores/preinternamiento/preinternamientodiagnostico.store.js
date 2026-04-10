import { defineStore } from 'pinia'
import { preinternamientodiagnosticoService } from '@/services/preinternamiento/preinternamientodiagnostico.service'
import { errorAlert, successAlert } from '@/utils/alert'

function obtenerIdPersonalUser() {
  const rawUser = sessionStorage.getItem('user')
  if (!rawUser) return ''

  try {
    const user = JSON.parse(rawUser)
    return String(
      user?.idPersonal ||
        user?.id_personal ||
        user?.idpersonal ||
        user?.idUsuario ||
        user?.id_usuario ||
        '',
    )
  } catch {
    return ''
  }
}

export const preinternamientodiagnosticoStore = defineStore('preintdiagnostioform', {
  state: () => ({
    loading: false,
    ultimoResultado: null,
    idDiagGenerado: null,
    contextIds: {
      idInt: '',
      idCtacte: '',
      idPersonalUser: '',
    },
  }),

  actions: {
    setContextIds({ idInt = '', idCtacte = '', idPersonalUser = '' } = {}) {
      this.contextIds.idInt = String(idInt || this.contextIds.idInt || '')
      this.contextIds.idCtacte = String(idCtacte || this.contextIds.idCtacte || '')

      const idUserAuto = idPersonalUser || obtenerIdPersonalUser()
      this.contextIds.idPersonalUser = String(idUserAuto || this.contextIds.idPersonalUser || '')
    },

    limpiarContexto() {
      this.contextIds = {
        idInt: '',
        idCtacte: '',
        idPersonalUser: '',
      }
    },

    async registrarDiagnostico(form = {}) {
      this.loading = true

      try {
        // Garantiza que los ids automáticos estén listos antes de enviar.
        this.setContextIds()

        const payload = {
          idInt: this.contextIds.idInt,
          idCtacte: this.contextIds.idCtacte,
          idPersonalUser: this.contextIds.idPersonalUser,
          fecha: form.fecha || form.fechaInternamiento || '',
          idMedico: form.idMedico || '',
          cie10: form.codigoCie10 || form.cie10 || '',
          tipo: form.tipoDiagnostico || form.tipo || '',
          obs: form.otroDiagnostico || form.obs || '',
          idEspecialidad: form.idEspecialidad || '',
          punto: form.punto || '11',
        }

        if (!payload.idInt || !payload.idCtacte) {
          throw new Error('Falta idInt o idCtacte para registrar el diagnóstico')
        }

        if (!payload.idPersonalUser) {
          throw new Error('No se pudo obtener idPersonalUser de sesión')
        }

        const { data } = await preinternamientodiagnosticoService.registarpreintdiagnostico(payload)

        if (data.estado !== 'success') {
          throw new Error(data.mensaje || 'No se pudo registrar el diagnóstico')
        }

        this.ultimoResultado = data
        this.idDiagGenerado = data.idDiag || null

        successAlert(data.mensaje || 'Diagnóstico registrado correctamente')
        return data
      } catch (e) {
        const mensaje = e.response?.data?.mensaje || e.message || 'Error al registrar diagnóstico'
        errorAlert(mensaje)
      } finally {
        this.loading = false
      }
    },
  },
})
