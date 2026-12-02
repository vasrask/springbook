import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Edit,
  Star,
} from 'lucide-react'
import axios from 'axios'

import { useAuth } from '../context/AuthContext'
import { getLibraryEntry } from '../services/libraryService'
import { getNotesForBook } from '../services/readingNoteService'
import type { UserBook } from '../types/book'
import type { ReadingNote } from '../types/readingNote'
import EditBookForm from '../components/EditBookForm'

const statusLabels: Record<UserBook['status'], string> = {
  WANT_TO_READ: 'Want to read',
  CURRENTLY_READING: 'Currently reading',
  READ: 'Read',
  ON_HOLD: 'On hold',
  DROPPED: 'Dropped',
}

const noteTypeLabels: Record<ReadingNote['noteType'], string> = {
  GENERAL: 'General',
  CHAPTER: 'Chapter',
  QUOTE: 'Quote',
  REFLECTION: 'Reflection',
}

const formatDate = (date: string | null) => {
  if (!date) return 'Not specified'

  return new Date(`${date}T00:00:00`).toLocaleDateString()
}

export default function BookDetailsPage() {
  const { userBookId } = useParams()
  const navigate = useNavigate()
  const { logout } = useAuth()

  const [book, setBook] = useState<UserBook | null>(null)
  const [notes, setNotes] = useState<ReadingNote[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)

  const loadBookDetails = useCallback(async () => {
    if (!userBookId || !/^\d+$/.test(userBookId)) {
      setError('Invalid book ID.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    try {
      const id = Number(userBookId)

      const [bookResult, notesResult] = await Promise.all([
        getLibraryEntry(id),
        getNotesForBook(id),
      ])

      setBook(bookResult)
      setNotes(notesResult)
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          logout()
          return
        }

        if (err.response?.status === 404) {
          setError('This book could not be found in your library.')
          return
        }
      }

      setError('Unable to load book details. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [userBookId, logout])

  useEffect(() => {
    void loadBookDetails()
  }, [loadBookDetails])

  if (loading) {
    return (
      <main className="min-h-screen bg-stone-100 px-6 py-16">
        <p className="text-center text-stone-500">
          Loading book details...
        </p>
      </main>
    )
  }

  if (error || !book) {
    return (
      <main className="min-h-screen bg-stone-100 px-6 py-16">
        <div className="mx-auto max-w-3xl rounded-xl bg-white p-8 text-center">
          <p className="text-red-700">
            {error || 'Book not found.'}
          </p>

          <button
            onClick={() => navigate('/library')}
            className="mt-5 font-semibold text-emerald-800 hover:underline"
          >
            Back to library
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-stone-100">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
          <button
            onClick={() => navigate('/library')}
            className="flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-emerald-800"
          >
            <ArrowLeft size={18} />
            Back to library
          </button>

          <span className="flex items-center gap-2 font-bold text-stone-900">
            <BookOpen size={22} className="text-emerald-800" />
            SpringBook
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-6 py-10">
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="grid gap-8 md:grid-cols-[220px_1fr]">
            <div className="flex h-72 items-center justify-center rounded-xl bg-emerald-50">
              {book.coverUrl && !imageFailed ? (
                <img
                  src={book.coverUrl}
                  alt={`Cover of ${book.bookTitle}`}
                  onError={() => setImageFailed(true)}
                  className="h-full w-full rounded-xl object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-3 p-5 text-center">
                  <BookOpen size={56} className="text-emerald-800" />
                  <span className="font-semibold text-emerald-900">
                    {book.bookTitle}
                  </span>
                </div>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h1 className="text-3xl font-bold text-stone-900">
                    {book.bookTitle}
                  </h1>

                  <p className="mt-2 text-lg text-stone-500">
                    {book.bookAuthor}
                  </p>
                </div>

                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-900"
                >
                  <Edit size={16} />
                  Edit book
                </button>
              </div>

              <div className="mt-5">
                <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800">
                  {statusLabels[book.status]}
                </span>
              </div>

              <div className="mt-5">
                <p className="text-sm font-medium text-stone-500">
                  My rating
                </p>

                {book.rating !== null ? (
                  <div className="mt-1 flex items-center gap-2 text-amber-500">
                    <Star size={19} fill="currentColor" />
                    <span className="font-semibold">
                      {book.rating}/5
                    </span>
                  </div>
                ) : (
                  <p className="mt-1 text-stone-400">
                    Not rated yet
                  </p>
                )}
              </div>

              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-stone-500">
                    Started reading
                  </p>
                  <p className="mt-1 font-medium text-stone-800">
                    {formatDate(book.startedAt)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-stone-500">
                    Finished reading
                  </p>
                  <p className="mt-1 font-medium text-stone-800">
                    {formatDate(book.finishedAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <section className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-xl font-bold text-stone-900">
              My summary
            </h2>

            <p className="mt-4 whitespace-pre-wrap leading-7 text-stone-600">
              {book.personalSummary || 'You have not written a summary yet.'}
            </p>
          </section>

          <section className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-xl font-bold text-stone-900">
              My review
            </h2>

            <p className="mt-4 whitespace-pre-wrap leading-7 text-stone-600">
              {book.personalReview || 'You have not written a review yet.'}
            </p>
          </section>
        </div>

        <section className="mt-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-stone-900">
                Reading journal
              </h2>
              <p className="mt-1 text-sm text-stone-500">
                Your notes and reflections about this book.
              </p>
            </div>

            <span className="rounded-full bg-stone-200 px-3 py-1 text-sm text-stone-700">
              {notes.length} {notes.length === 1 ? 'note' : 'notes'}
            </span>
          </div>

          {notes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
              <CalendarDays
                size={36}
                className="mx-auto text-emerald-800"
              />
              <p className="mt-3 font-medium text-stone-800">
                No journal entries yet
              </p>
              <p className="mt-1 text-sm text-stone-500">
                Your reading notes will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {notes.map((note) => (
                <article
                  key={note.id}
                  className="rounded-xl border border-stone-200 bg-white p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold text-stone-900">
                      {note.title}
                    </h3>

                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
                      {noteTypeLabels[note.noteType]}
                    </span>
                  </div>

                  <p className="mt-1 text-xs text-stone-400">
                    {new Date(note.createdAt).toLocaleString()}
                  </p>

                  <p className="mt-4 whitespace-pre-wrap leading-7 text-stone-600">
                    {note.content}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>

      {isEditing && (
        <EditBookForm
          userBook={book}
          onClose={() => setIsEditing(false)}
          onUpdated={loadBookDetails}
        />
      )}
    </main>
  )
}