import api from '../lib/api'
import type {
  UserBook,
  UserBookRequest,
  UserBookUpdateRequest,
} from '../types/book'

export const getLibrary = async (): Promise<UserBook[]> => {
  const response = await api.get<UserBook[]>('/library')
  return response.data
}

export const getLibraryByStatus = async (
  status: string,
): Promise<UserBook[]> => {
  const response = await api.get<UserBook[]>(
    `/library/status/${status}`,
  )

  return response.data
}

export const addToLibrary = async (
  data: UserBookRequest,
): Promise<UserBook> => {
  const response = await api.post<UserBook>('/library', data)
  return response.data
}

export const updateLibraryEntry = async (
  userBookId: number,
  data: UserBookUpdateRequest,
): Promise<UserBook> => {
  const response = await api.put<UserBook>(
    `/library/${userBookId}`,
    data,
  )
  return response.data
}

export const getLibraryEntry = async (
  userBookId: number,
): Promise<UserBook> => {
  const response = await api.get<UserBook>(
    `/library/${userBookId}`,
  )

  return response.data
}