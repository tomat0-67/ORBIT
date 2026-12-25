import { describe, expect, it } from 'vitest'
import { childPath, fileExtension, formatSize, searchLoaded } from './explorer'

describe('Project explorer', () => {
  it('handles names and extensions', () => {
    expect(childPath('/', 'été.txt')).toBe('/été.txt')
    expect(fileExtension('README.md')).toBe('md')
    expect(fileExtension('.gitignore')).toBe('')
    expect(() => childPath('/project', '..')).toThrow()
    expect(formatSize(1024)).toBe('1.0 Kio')
  })
  it('searches loaded entries only', () => {
    const cache = { '/project': [{ name: 'notes.txt', kind: 'file' as const }] }
    expect(searchLoaded(cache, 'NOTES')).toEqual([{ name: 'notes.txt', kind: 'file', path: '/project/notes.txt' }])
    expect(searchLoaded(cache, 'missing')).toEqual([])
  })
  it('caps results for large loaded directories', () => {
    const cache = { '/project': Array.from({ length: 10000 }, (_, i) => ({ name: 'file' + i, kind: 'file' as const })) }
    expect(searchLoaded(cache, 'file')).toHaveLength(200)
  })
})
