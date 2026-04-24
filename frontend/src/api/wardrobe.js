import { api } from './client'

export const wardrobeApi = {
  get:    ()            => api.get('/wardrobe/'),
  add:    (item)        => api.post('/wardrobe/items', item),
  update: (id, body)    => api.patch(`/wardrobe/items/${id}`, body),
  remove: (id)          => api.del(`/wardrobe/items/${id}`),
}
