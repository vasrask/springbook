export type NoteType =
  | 'GENERAL'
  | 'CHAPTER'
  | 'QUOTE'
  | 'REFLECTION'

export interface ReadingNote {
  id: number
  userBookId: number
  bookTitle: string
  title: string
  content: string
  noteType: NoteType
  createdAt: string
  updatedAt: string
}