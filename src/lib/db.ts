import { openDB, type IDBPDatabase } from 'idb'
import type { EvidenceFile } from '../types'

const DB_NAME = 'forensic-intel'
const DB_VERSION = 1
const STORE = 'evidence'

let dbPromise: Promise<IDBPDatabase> | null = null

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE)) {
          const store = db.createObjectStore(STORE, { keyPath: 'id' })
          store.createIndex('addedAt', 'addedAt')
        }
      },
    })
  }
  return dbPromise
}

export async function saveEvidence(file: EvidenceFile) {
  const db = await getDB()
  await db.put(STORE, file)
}

export async function getAllEvidence(): Promise<EvidenceFile[]> {
  const db = await getDB()
  const all = await db.getAll(STORE)
  return all.sort((a, b) => b.addedAt - a.addedAt)
}

export async function getEvidence(id: string): Promise<EvidenceFile | undefined> {
  const db = await getDB()
  return db.get(STORE, id)
}

export async function deleteEvidence(id: string) {
  const db = await getDB()
  await db.delete(STORE, id)
}

export async function clearAllEvidence() {
  const db = await getDB()
  await db.clear(STORE)
}
