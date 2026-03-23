import api from './api'

export const loginService = {
  login(data) {
    return api.post('/login', data)
  },

  me(areaId) {
    return api.get('/auth/me', {
      headers: {
        'X-AREA-ID': areaId,
      },
    })
  },
}
