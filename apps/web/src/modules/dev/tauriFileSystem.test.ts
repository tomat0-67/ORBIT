import { beforeEach, describe, expect, it, vi } from 'vitest'
import { tauriFileSystem } from './tauriFileSystem'

const mocks = vi.hoisted(() => ({ open: vi.fn(), readDir: vi.fn(), dialog: vi.fn() }))
vi.mock('@tauri-apps/api/core', () => ({ isTauri: () => true }))
vi.mock('@tauri-apps/plugin-dialog', () => ({ open: mocks.dialog }))
vi.mock('@tauri-apps/plugin-fs', () => ({ open: mocks.open, readDir: mocks.readDir }))

function handle(bytes: Uint8Array, size = bytes.length) {
  let offset = 0
  return {
    stat: vi.fn().mockResolvedValue({ size }),
    read: vi.fn(async (buffer: Uint8Array) => {
      if (offset >= bytes.length) return null
      const count = Math.min(buffer.length, bytes.length - offset, 3)
      buffer.set(bytes.subarray(offset, offset + count))
      offset += count
      return count
    }),
    close: vi.fn().mockResolvedValue(undefined),
  }
}

describe('DEV file adapter', () => {
  beforeEach(() => vi.resetAllMocks())
  it('lists empty folders and preserves Unicode names', async () => {
    mocks.readDir.mockResolvedValueOnce([]).mockResolvedValueOnce([
      { name: 'école 🪐.txt', isDirectory: false }, { name: '资料', isDirectory: true },
    ])
    expect(await tauriFileSystem.readDirectory('/project')).toEqual([])
    expect(await tauriFileSystem.readDirectory('/project')).toEqual([
      { name: '资料', kind: 'directory' }, { name: 'école 🪐.txt', kind: 'file' },
    ])
  })
  it('reports access failures', async () => {
    mocks.readDir.mockRejectedValue(new Error('access denied'))
    mocks.open.mockRejectedValue(new Error('access denied'))
    await expect(tauriFileSystem.readDirectory('/project')).rejects.toThrow('access denied')
    await expect(tauriFileSystem.readTextFile('/project/a', 10)).rejects.toThrow('access denied')
  })
  it('reads partial UTF-8 chunks and closes', async () => {
    const file = handle(new TextEncoder().encode('été 🪐'))
    mocks.open.mockResolvedValue(file)
    expect(await tauriFileSystem.readTextFile('/project/a', 50)).toBe('été 🪐')
    expect(file.close).toHaveBeenCalledOnce()
  })
  it('rejects large files before reading', async () => {
    const file = handle(new Uint8Array(), 11)
    mocks.open.mockResolvedValue(file)
    await expect(tauriFileSystem.readTextFile('/project/a', 10)).rejects.toThrow('FILE_TOO_LARGE')
    expect(file.read).not.toHaveBeenCalled()
    expect(file.close).toHaveBeenCalledOnce()
  })
  it.each([new Uint8Array([0xff]), new Uint8Array([65, 0, 66])])('rejects non text bytes', async (bytes) => {
    const file = handle(bytes)
    mocks.open.mockResolvedValue(file)
    await expect(tauriFileSystem.readTextFile('/project/a', 10)).rejects.toThrow('NOT_TEXT')
    expect(file.close).toHaveBeenCalledOnce()
  })
  it.each(['stat', 'read'] as const)('closes after a %s failure', async (method) => {
    const file = handle(new Uint8Array([65]))
    file[method].mockRejectedValueOnce(new Error('read failure'))
    mocks.open.mockResolvedValue(file)
    await expect(tauriFileSystem.readTextFile('/project/a', 10)).rejects.toThrow('read failure')
    expect(file.close).toHaveBeenCalledOnce()
  })
})
