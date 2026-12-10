import { createSeedItems } from '../data/seedItems'

const STORAGE_KEY = 'lost_found_detective_items_v1'

export function loadItems() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const seeded = createSeedItems()
      saveItems(seeded)
      return seeded
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : createSeedItems()
  } catch {
    return createSeedItems()
  }
}

export function saveItems(items) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    return true
  } catch {
    return false
  }
}

export function resetDemoItems() {
  const seeded = createSeedItems()
  saveItems(seeded)
  return seeded
}

export function clearAllItems() {
  saveItems([])
  return []
}

export function createItemId(type) {
  const randomPart = Math.random().toString(36).slice(2, 7)
  return `${type}-${Date.now()}-${randomPart}`
}
