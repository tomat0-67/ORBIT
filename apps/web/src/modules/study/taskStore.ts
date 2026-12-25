export const studyDatabaseName = 'orbit-local'
const studyDatabaseVersion = 1
const studyTasksStore = 'studyTasks'
export const MAX_STUDY_TASKS = 200

export interface StudyTask {
  id: string
  title: string
  subject: string
  dueDate: string
  completed: boolean
  createdAt: string
}
export interface NewStudyTask {
  title: string
  subject: string
  dueDate: string
}
export class StudyStoreError extends Error {
  constructor(public readonly code: 'invalid' | 'limit' | 'conflict' | 'corrupt' | 'blocked') {
    super(code)
    this.name = 'StudyStoreError'
  }
}
function validDate(value: string) {
  if (!value) return true
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value + 'T00:00:00Z')
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}
export function isStudyTask(value: unknown): value is StudyTask {
  if (!value || typeof value !== 'object') return false
  const task = value as Partial<StudyTask>
  return typeof task.id === 'string' && task.id.length > 0 && task.id.length <= 128
    && typeof task.title === 'string' && task.title.trim().length > 0 && task.title.length <= 120
    && typeof task.subject === 'string' && task.subject.length > 0 && task.subject.length <= 60
    && typeof task.dueDate === 'string' && validDate(task.dueDate)
    && typeof task.completed === 'boolean'
    && typeof task.createdAt === 'string' && task.createdAt.length <= 32
    && !Number.isNaN(Date.parse(task.createdAt))
}
function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(studyDatabaseName, studyDatabaseVersion)
    let blocked = false
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(studyTasksStore)) database.createObjectStore(studyTasksStore, { keyPath: 'id' })
    }
    request.onblocked = () => { blocked = true; reject(new StudyStoreError('blocked')) }
    request.onsuccess = () => {
      if (blocked) { request.result.close(); return }
      request.result.onversionchange = () => request.result.close()
      resolve(request.result)
    }
    request.onerror = () => reject(request.error ?? new Error('IndexedDB could not be opened'))
  })
}
async function transact<T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore, result: (value: T) => void, fail: (error: Error) => void) => void,
): Promise<T> {
  const database = await openDatabase()
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(studyTasksStore, mode)
      let value: T
      let failure: Error | undefined
      const fail = (error: Error) => { failure = error; transaction.abort() }
      transaction.oncomplete = () => resolve(value)
      transaction.onabort = () => reject(failure ?? transaction.error ?? new Error('IndexedDB transaction aborted'))
      transaction.onerror = () => { failure ??= transaction.error ?? new Error('IndexedDB transaction failed') }
      try {
        operation(transaction.objectStore(studyTasksStore), (result) => { value = result }, fail)
      } catch (error) {
        fail(error instanceof Error ? error : new Error('IndexedDB operation failed'))
      }
    })
  } finally { database.close() }
}
export function loadStudyTasks(): Promise<StudyTask[]> {
  return transact('readonly', (store, result, fail) => {
    const request = store.getAll(undefined, MAX_STUDY_TASKS + 1)
    request.onsuccess = () => {
      const records: unknown[] = request.result
      if (records.length > MAX_STUDY_TASKS || !records.every(isStudyTask)) { fail(new StudyStoreError('corrupt')); return }
      result(records)
    }
  })
}
function sameTask(a: StudyTask, b: StudyTask) {
  return a.id === b.id && a.title === b.title && a.subject === b.subject
    && a.dueDate === b.dueDate && a.completed === b.completed && a.createdAt === b.createdAt
}
export function saveStudyTask(task: StudyTask, expected?: StudyTask): Promise<void> {
  if (!isStudyTask(task) || (expected && (!isStudyTask(expected) || expected.id !== task.id))) return Promise.reject(new StudyStoreError('invalid'))
  return transact('readwrite', (store, result, fail) => {
    const current = store.get(task.id)
    current.onsuccess = () => {
      const existing: unknown = current.result
      if (existing !== undefined && !isStudyTask(existing)) { fail(new StudyStoreError('corrupt')); return }
      if (expected ? !existing || !sameTask(existing as StudyTask, expected) : existing !== undefined) { fail(new StudyStoreError('conflict')); return }
      if (expected) { store.put(task); result(undefined); return }
      const count = store.count()
      count.onsuccess = () => {
        if (count.result >= MAX_STUDY_TASKS) { fail(new StudyStoreError('limit')); return }
        store.add(task)
        result(undefined)
      }
    }
  })
}
export function deleteStudyTask(taskId: string, expected?: StudyTask): Promise<void> {
  if (!taskId || (expected && (!isStudyTask(expected) || expected.id !== taskId))) return Promise.reject(new StudyStoreError('invalid'))
  return transact('readwrite', (store, result, fail) => {
    const current = store.get(taskId)
    current.onsuccess = () => {
      if (current.result !== undefined && !isStudyTask(current.result)) { fail(new StudyStoreError('corrupt')); return }
      if (expected && (!current.result || !sameTask(current.result, expected))) { fail(new StudyStoreError('conflict')); return }
      store.delete(taskId)
      result(undefined)
    }
  })
}
export function createStudyTask(input: NewStudyTask, now = new Date()): StudyTask | null {
  const title = input.title.trim()
  const subject = input.subject.trim()
  if (!title || title.length > 120 || subject.length > 60 || !validDate(input.dueDate)) return null
  return {
    id: globalThis.crypto?.randomUUID?.() ?? `${now.getTime()}-${Math.random().toString(36).slice(2)}`,
    title, subject: subject || 'Sans matière', dueDate: input.dueDate, completed: false, createdAt: now.toISOString(),
  }
}
