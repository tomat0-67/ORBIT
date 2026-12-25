import type { ProjectEntry } from './fileSystemPort'

export function childPath(parent: string, name: string) {
  if (!name || name === '.' || name === '..' || name.includes('/')) throw new Error('Nom invalide')
  return parent.replace(/\/$/, '') + '/' + name
}

export function fileExtension(name: string) {
  const index = name.lastIndexOf('.')
  return index > 0 ? name.slice(index + 1).toLowerCase() : ''
}

export function formatSize(bytes?: number) {
  if (bytes === undefined) return 'Taille inconnue'
  return bytes < 1024 ? bytes + ' o' : (bytes / 1024).toFixed(1) + ' Kio'
}

export function searchLoaded(cache: Record<string, ProjectEntry[]>, query: string) {
  const term = query.trim().toLocaleLowerCase()
  if (!term) return []
  const matches: (ProjectEntry & { path: string })[] = []
  for (const [parent, entries] of Object.entries(cache)) {
    for (const entry of entries) {
      if (entry.name.toLocaleLowerCase().includes(term)) {
        matches.push({ ...entry, path: childPath(parent, entry.name) })
        if (matches.length >= 200) return matches
      }
    }
  }
  return matches
}
