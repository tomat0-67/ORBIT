import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createStudyTask, deleteStudyTask, loadStudyTasks, MAX_STUDY_TASKS, saveStudyTask, studyDatabaseName } from './taskStore'

function reset() {
  return new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(studyDatabaseName)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
    request.onblocked = () => reject(new Error('Database blocked'))
  })
}
function task(index: number) {
  return { ...createStudyTask({ title: 'Devoir ' + index, subject: 'Cours', dueDate: '' })!, id: 'task-' + index }
}
async function insertRaw(value: unknown) {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(studyDatabaseName, 1)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('studyTasks', 'readwrite')
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error)
      tx.objectStore('studyTasks').put(value)
    })
  } finally { db.close() }
}
describe('Study storage reliability', () => {
  beforeEach(reset)
  afterEach(async () => { vi.restoreAllMocks(); await reset() })
  it('reports unavailable storage', async () => {
    vi.spyOn(indexedDB, 'open').mockImplementationOnce(() => { throw new Error('unavailable') })
    await expect(loadStudyTasks()).rejects.toThrow('unavailable')
  })
  it('rejects invalid input and dates', async () => {
    expect(createStudyTask({ title: 'Test', subject: '', dueDate: '2026-02-31' })).toBeNull()
    await expect(saveStudyTask({ ...task(1), title: 'x'.repeat(121) })).rejects.toMatchObject({ code: 'invalid' })
  })
  it('reports corrupt records without removing them', async () => {
    await loadStudyTasks()
    await insertRaw({ id: 'broken', title: 42 })
    await expect(loadStudyTasks()).rejects.toMatchObject({ code: 'corrupt' })
    await expect(loadStudyTasks()).rejects.toMatchObject({ code: 'corrupt' })
  })
  it('enforces the limit across simultaneous inserts', async () => {
    for (let i = 0; i < MAX_STUDY_TASKS - 1; i++) await saveStudyTask(task(i))
    const results = await Promise.allSettled([saveStudyTask(task(300)), saveStudyTask(task(301))])
    expect(results.filter(result => result.status === 'fulfilled')).toHaveLength(1)
    expect(await loadStudyTasks()).toHaveLength(MAX_STUDY_TASKS)
  })
  it('rejects stale updates and deletes', async () => {
    const original = task(1)
    await saveStudyTask(original)
    const updated = { ...original, completed: true }
    await saveStudyTask(updated, original)
    await expect(saveStudyTask({ ...original, title: 'Autre' }, original)).rejects.toMatchObject({ code: 'conflict' })
    await expect(deleteStudyTask(original.id, original)).rejects.toMatchObject({ code: 'conflict' })
    expect(await loadStudyTasks()).toEqual([updated])
  })
})
