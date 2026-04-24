import { api } from './client'

export const tryonApi = {
  run: ({ personFile, garmentFile, category, garmentPhotoType = 'flat-lay', numSamples = 1, seed = 42, productId }) => {
    const form = new FormData()
    form.append('person_image', personFile)
    form.append('garment_image', garmentFile)
    form.append('category', category)
    form.append('garment_photo_type', garmentPhotoType)
    form.append('num_samples', numSamples)
    form.append('seed', seed)
    if (productId) form.append('product_id', productId)
    return api.form('/tryon/', form)
  },

  history: () => api.get('/tryon/history'),
}
