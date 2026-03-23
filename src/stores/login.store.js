import { defineStore } from 'pinia'
import { loginService } from '@/services/login.service'
import { errorAlert, successAlert } from '@/utils/alert'

const USER_KEY = 'user'
const ACCESS_IDS_KEY = 'accessIds'
const AREA_ID_KEY = 'areaId'
const DEFAULT_AREA_ID = '02'

const normalizeAreaId = (value) => {
  if (!value) return DEFAULT_AREA_ID
  const normalized = String(value).trim().toUpperCase()
  if (normalized === 'HOSPITALIZACION' || normalized === 'HOSPITALIZACIÓN') {
    return DEFAULT_AREA_ID
  }
  return String(value).trim()
}

export const loginStore = defineStore('logins', {
  state: () => ({
    user: null,
    accessIds: [],
    areaId: DEFAULT_AREA_ID,
    loading: false,
  }),

  actions: {
    async login(form) {
      this.loading = true

      try {
        const { data } = await loginService.login(form)
        if (data.status != 'success') {
          throw new Error(data.msg)
        }
        this.user = data.data
        sessionStorage.setItem(USER_KEY, JSON.stringify(data.data))

        await this.loadContext(this.areaId)
        successAlert(data.msg)
        return true
      } catch (e) {
        errorAlert(e.response?.data?.msg || e.message)
        return false
      } finally {
        this.loading = false
      }
    },

    async loadContext(areaId = this.areaId) {
      if (!this.user) return

      const resolvedAreaId = normalizeAreaId(areaId)

      const { data } = await loginService.me(resolvedAreaId)
      if (data.status !== 'success') {
        throw new Error(data.msg)
      }

      this.areaId = resolvedAreaId
      this.accessIds = (data.data?.accessIds || [])
        .map((id) => Number(id))
        .filter((id) => !Number.isNaN(id))

      sessionStorage.setItem(AREA_ID_KEY, this.areaId)
      sessionStorage.setItem(ACCESS_IDS_KEY, JSON.stringify(this.accessIds))
    },

    hydrateUser() {
      const sessionUser = sessionStorage.getItem(USER_KEY)
      const sessionAccessIds = sessionStorage.getItem(ACCESS_IDS_KEY)
      const sessionAreaId = sessionStorage.getItem(AREA_ID_KEY)

      this.user = sessionUser ? JSON.parse(sessionUser) : null
      this.accessIds = sessionAccessIds
        ? JSON.parse(sessionAccessIds)
            .map((id) => Number(id))
            .filter((id) => !Number.isNaN(id))
        : []
      this.areaId = normalizeAreaId(sessionAreaId)
    },

    hasAccess(idAcceso) {
      return this.accessIds.includes(Number(idAcceso))
    },

    logout() {
      this.user = null
      this.accessIds = []

      sessionStorage.removeItem(USER_KEY)
      sessionStorage.removeItem(ACCESS_IDS_KEY)
      sessionStorage.removeItem(AREA_ID_KEY)
    },
  },
})
