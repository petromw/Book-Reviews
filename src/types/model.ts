export interface Book {
  id: string; title: string; authors: string[]; originalYear: number | null
  editionYear: number | null; publisher: string | null; isbn10: string | null; isbn13: string | null
  synopsis: string | null; cover: string | null; coverSource: string | null
  series: string | null; volume: number | null; category: string; genres: string[]
  dateRead: string | null; sources: string[]; researchStatus: string; criticismStatus: string
}
export interface Collection { id: string; name: string; series: boolean; bookIds: string[]; dateRead: string | null }
export interface Criticism {
  id: string; bookId: string; topic: string; explanation: string; question: string
  sources: string[]; classification: 'professional' | 'reader'; frequency: string
}
export const dimensions = [
  ['recommendation', 'Overall recommendation'], ['writing', 'Writing & storytelling'],
  ['characters', 'Character development'], ['originality', 'Originality'],
  ['pacing', 'Pacing & engagement'], ['emotional', 'Emotional impact'], ['world', 'World-building']
] as const
export type Dimension = typeof dimensions[number][0]
export const reflections = [
  ['memorable', 'What stayed with you most?'], ['favorite', 'Favorite character or concept'],
  ['dislike', 'What did you dislike?'], ['audience', 'Who would enjoy this?'],
  ['recommendTo', 'Who would you recommend it to?'], ['review', 'Your written review']
] as const
export type Reflection = typeof reflections[number][0]
export type Agreement = 'strongly agree' | 'somewhat agree' | 'neutral' | 'somewhat disagree' | 'strongly disagree' | 'not applicable'
export const agreements: Agreement[] = ['strongly agree', 'somewhat agree', 'neutral', 'somewhat disagree', 'strongly disagree', 'not applicable']
export interface Review {
  schemaVersion: 2; collectionId: string; bookIds: string[]; status: 'draft' | 'completed'
  overall: number | null; ratings: Partial<Record<Dimension, number>>
  volumeRatings: Record<string, number>; volumeNotes: Record<string, string>
  reflections: Partial<Record<Reflection, string>>; reread: 'yes' | 'no' | 'maybe' | null
  seriesQuality: number | null; seriesPayoff: number | null; seriesNotes: string
  criticism: Record<string, { answer: Agreement | null; notes: string }>
  createdAt: string; updatedAt: string; completedAt: string | null
}
export interface Backup { schemaVersion: 2; exportedAt: string; reviews: Review[] }
export function newReview(c: Collection): Review {
  const now = new Date().toISOString()
  return { schemaVersion: 2, collectionId: c.id, bookIds: [...c.bookIds], status: 'draft', overall: null,
    ratings: {}, volumeRatings: {}, volumeNotes: {}, reflections: {}, reread: null,
    seriesQuality: null, seriesPayoff: null, seriesNotes: '', criticism: {},
    createdAt: now, updatedAt: now, completedAt: null }
}
