import { useState } from 'react'
import type { ProjectEntry } from './fileSystemPort'
import { childPath, fileExtension, formatSize, searchLoaded } from './explorer'
import { tauriFileSystem } from './tauriFileSystem'

type Item = ProjectEntry & { path: string }
const LIMIT = 512 * 1024
function label(path: string) { return path.split('/').filter(Boolean).at(-1) || '/' }
export function DevPanel() {
  const [root, setRoot] = useState('')
  const [cache, setCache] = useState<Record<string, ProjectEntry[]>>({})
  const [expanded, setExpanded] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [recent, setRecent] = useState<Item[]>([])
  const [visible, setVisible] = useState<Record<string, number>>({})
  const [preview, setPreview] = useState<{ name: string; content: string } | null>(null)

  async function choose() {
    if (!tauriFileSystem.isAvailable()) { setError('La sélection de dossiers est disponible dans l’application desktop ORBIT.'); return }
    setBusy(true); setError('')
    try {
      const selected = await tauriFileSystem.chooseProjectDirectory()
      if (!selected) return
      const entries = await tauriFileSystem.readDirectory(selected)
      setRoot(selected); setCache({ [selected]: entries }); setExpanded([selected])
      setPreview(null); setRecent([]); setQuery(''); setVisible({})
    } catch { setError('Impossible d’ouvrir ce dossier. Vérifie son accès.') }
    finally { setBusy(false) }
  }
  async function toggle(path: string) {
    if (busy) return
    if (expanded.includes(path)) { setExpanded(expanded.filter(p => p !== path)); return }
    setBusy(true); setError('')
    try {
      if (!cache[path]) {
        const entries = await tauriFileSystem.readDirectory(path)
        setCache(current => ({ ...current, [path]: entries }))
      }
      setExpanded(current => [...current, path])
    } catch { setError('Impossible de lire ce dossier. Il a peut-être été déplacé ou supprimé.') }
    finally { setBusy(false) }
  }
  async function refresh() {
    if (!root || busy) return
    setBusy(true); setError('')
    try {
      const entries = await tauriFileSystem.readDirectory(root)
      setCache({ [root]: entries }); setExpanded([root]); setPreview(null); setRecent([]); setVisible({})
    } catch { setError('Le dossier racine est inaccessible. Sélectionne à nouveau le projet.') }
    finally { setBusy(false) }
  }
  async function openFile(item: Item) {
    if (busy) return
    setBusy(true); setError('')
    try {
      const content = await tauriFileSystem.readTextFile(item.path, LIMIT)
      setPreview({ name: item.name, content })
      setRecent(current => [item, ...current.filter(x => x.path !== item.path)].slice(0, 10))
    } catch (e) {
      setPreview(null)
      setError(e instanceof Error && e.message === 'FILE_TOO_LARGE' ? 'Aperçu limité à 512 Kio.'
        : e instanceof Error && e.message === 'NOT_TEXT' ? 'Ce fichier ne contient pas de texte UTF-8 valide.'
        : 'Fichier inaccessible ou supprimé. Actualise le projet.')
    } finally { setBusy(false) }
  }
  function items(path: string, limit = Infinity): Item[] {
    return (cache[path] ?? []).slice(0, limit).flatMap(entry => {
      try { return [{ ...entry, path: childPath(path, entry.name) }] } catch { return [] }
    })
  }
  const matches = searchLoaded(cache, query).map(item => ({ ...item, kind: item.kind }))
  function more(path: string) {
    const count = visible[path] ?? 200
    return (cache[path]?.length ?? 0) > count ? <button className="button" onClick={() => setVisible(v => ({ ...v, [path]: count + 200 }))}>Afficher plus</button> : null
  }
  function row(item: Item, depth: number) {
    const dir = item.kind === 'directory'
    const open = expanded.includes(item.path)
    return <div key={item.path} style={{ paddingLeft: depth * 16 }}>
      <button className="file-row folder-button" disabled={busy} aria-expanded={dir ? open : undefined}
        onClick={() => dir ? toggle(item.path) : openFile(item)}>
        <span>{dir ? open ? '▾' : '▸' : 'F'}</span><span>{item.name}</span>
        <small>{dir ? 'Dossier' : (fileExtension(item.name) || 'Fichier') + ' · ' + formatSize(item.size)}</small>
      </button>
      {dir && open && <div>{items(item.path, visible[item.path] ?? 200).map(child => row(child, depth + 1))}{more(item.path)}</div>}
    </div>
  }
  return <section className="dev-workspace">
    <div className="dev-toolbar"><div><span className="kicker">Explorateur local</span>
      <h2>{root ? label(root) : 'Aucun dossier ouvert'}</h2><p>{root || 'Choisis un dossier de projet.'}</p></div>
      <button className="button button-primary" disabled={busy} onClick={choose}> {root ? 'Changer de dossier' : 'Ouvrir un dossier'}</button>
    </div>
    {error && <p role="status" className="dev-message">{error}</p>}
    {root && <>
      <div className="dev-toolbar">
        <button className="button" disabled={busy} onClick={() => { setExpanded([root]); setQuery('') }}>Racine</button>
        <button className="button" disabled={busy} onClick={refresh}>Actualiser</button>
        <input aria-label="Rechercher dans les dossiers chargés" placeholder="Rechercher les noms chargés" value={query} onChange={e => setQuery(e.target.value)} />
      </div>
      <div className="file-list">{query.trim() ? matches.length ? matches.map(i => row(i, 0)) : <p>Aucun résultat chargé.</p>
        : items(root).length ? items(root, visible[root] ?? 200).map(i => row(i, 0)) : <p>Ce dossier est vide.</p>}{!query.trim() && more(root)}</div>
      {recent.length > 0 && <section><h3>Fichiers récents</h3>{recent.map(i => <button key={i.path} className="button" disabled={busy} onClick={() => openFile(i)}>{i.name}</button>)}</section>}
      {preview && <section className="dev-file-preview"><div className="file-list-heading">{preview.name}
        <button className="button" onClick={() => setPreview(null)}>Fermer</button></div>
        <pre style={{ overflow: 'auto', maxHeight: '60vh', padding: 14 }}>{preview.content || 'Fichier vide.'}</pre></section>}
      <p className="task-storage-note">Recherche dans les dossiers déjà chargés. Aperçu UTF-8 en lecture seule, limité à 512 Kio. Les récents restent dans cette session.</p>
    </>}
  </section>
}
