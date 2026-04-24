const KEY = "fm_person_gallery"

export function getPersonPhotos() {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]") } catch { return [] }
}

export async function savePersonPhoto(file) {
  const dataUrl = await fileToDataUrl(file)
  const photos = getPersonPhotos()
  const entry = { id: Date.now().toString(), dataUrl, name: file.name, date: new Date().toISOString() }
  // keep max 10 photos
  const updated = [entry, ...photos].slice(0, 10)
  localStorage.setItem(KEY, JSON.stringify(updated))
  return entry
}

export function removePersonPhoto(id) {
  const updated = getPersonPhotos().filter(p => p.id !== id)
  localStorage.setItem(KEY, JSON.stringify(updated))
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export async function dataUrlToFile(dataUrl, name = "person.jpg") {
  const res = await fetch(dataUrl)
  const blob = await res.blob()
  return new File([blob], name, { type: blob.type })
}
