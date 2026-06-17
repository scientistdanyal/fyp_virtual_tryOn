import { api } from './client'

export const tryonApi = {
  run: ({ personFile, garmentFile, garmentPhotoId, category, garmentPhotoType = 'flat-lay', numSamples = 1, seed = 42, productId }) => {
    const form = new FormData()
    form.append('person_image', personFile)
    if (garmentFile) form.append('garment_image', garmentFile)
    if (garmentPhotoId) form.append('garment_photo_id', garmentPhotoId)
    form.append('category', category)
    form.append('garment_photo_type', garmentPhotoType)
    form.append('num_samples', numSamples)
    form.append('seed', seed)
    if (productId) form.append('product_id', productId)
    return api.form('/tryon/', form)
  },

  history: () => api.get('/tryon/history'),

  listGarmentPhotos: (category) => {
    const q = category ? `?category=${encodeURIComponent(category)}` : ''
    return api.get(`/tryon/garment-photos${q}`)
  },

  uploadGarmentPhoto: ({ file, category, name }) => {
    const form = new FormData()
    form.append('image', file)
    if (category) form.append('category', category)
    if (name) form.append('name', name)
    return api.form('/tryon/garment-photos', form)
  },

  deleteGarmentPhoto: (photoId) => api.del(`/tryon/garment-photos/${photoId}`),
}
