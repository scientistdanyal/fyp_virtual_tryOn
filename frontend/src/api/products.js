import { api } from './client'

export const productsApi = {
  list: (params = {}) => {
    const qs = new URLSearchParams()
    if (params.category) qs.set('category', params.category)
    if (params.brand)    qs.set('brand', params.brand)
    if (params.limit)    qs.set('limit', params.limit)
    if (params.offset)   qs.set('offset', params.offset)
    const q = qs.toString()
    return api.get(`/products/${q ? '?' + q : ''}`)
  },
  get: (id) => api.get(`/products/${id}`),
}
