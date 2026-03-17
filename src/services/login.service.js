import api from './api'

export const loginService = {
  login(data) {
    return api.post('/login', data)
  },
}
