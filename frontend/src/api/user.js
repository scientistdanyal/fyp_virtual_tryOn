import { api } from './client'

export const userApi = {
  me: ()           => api.get('/users/me'),
  update: (body)   => api.patch('/users/me', body),
  delete: ()       => api.del('/users/me'),
}
