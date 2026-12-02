import api from '../lib/api'
import type { ReadingNote } from '../types/readingNote'

export const getNotesForBook = async (
  userBookId: number,
): Promise<ReadingNote[]> => {
  const response = await api.get<ReadingNote[]>(
    `/notes/book/${userBookId}`,
  )

  return response.data
}