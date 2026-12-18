import rawBooks from './books.json'
import rawCollections from './collections.json'
import rawCriticism from './criticism.json'
import type { Book, Collection, Criticism } from '../types/model'
export const books = rawBooks as Book[]
export const collections = rawCollections as Collection[]
export const criticism = rawCriticism as Criticism[]
export const bookById = new Map(books.map(b => [b.id, b]))
export const collectionById = new Map(collections.map(c => [c.id, c]))
export const orderedCollections = [...collections].sort((a, b) =>
  (b.dateRead ?? '').localeCompare(a.dateRead ?? '') || a.name.localeCompare(b.name))
export function coverUrl(book: Book): string | undefined {
  return book.cover ? import.meta.env.BASE_URL + book.cover.replace(/^\//, '') : undefined
}

export function featuredBook(c: Collection): Book {
  return c.bookIds.map(id => bookById.get(id)!).reduce((best, book) =>
    (book.dateRead ?? '') > (best.dateRead ?? '') ? book : best)
}
