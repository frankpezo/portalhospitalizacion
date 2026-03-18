import { defineStore } from 'pinia'
import { loginService } from '@/services/login.service'
import { errorAlert, successAlert } from '@/utils/alert'

export const loginStore = defineStore('logins', {
  state: () => ({
    user: null,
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
        sessionStorage.setItem('user', JSON.stringify(data.data))
        successAlert(data.msg)
        return true
      } catch (e) {
        errorAlert(e.response?.data?.msg || e.message)
        return false
      } finally {
        this.loading = false
      }
    },
    hydrateUser() {
      const sessionUser = sessionStorage.getItem('user')
      this.user = sessionUser ? JSON.parse(sessionUser) : null
    },

    logout() {
      this.user = null
      sessionStorage.removeItem('user')
    },
  },
})
