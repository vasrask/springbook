import { useState, type FormEvent } from 'react'
import axios from 'axios'
import { X } from 'lucide-react'

import { updateLibraryEntry } from '../services/libraryService'
import type { ReadingStatus, UserBook, UserBookUpdateRequest } from '../types/book'
import StarRating from './StarRating'

interface EditBookFormProps {
  userBook: UserBook
  onClose: () => void
  onUpdated: () => void
}

const statuses: { value: ReadingStatus; label: string }[] = [
  { value: 'WANT_TO_READ', label: 'Want to read' },
  { value: 'CURRENTLY_READING', label: 'Currently reading' },
  { value: 'READ', label: 'Read' },
  { value: 'ON_HOLD', label: 'On hold' },
  { value: 'DROPPED', label: 'Dropped' },
]

export default function EditBookForm({
  userBook,
  onClose,
  onUpdated,
}: EditBookFormProps) {
  const [status, setStatus] = useState<ReadingStatus>(userBook.status)
  const [rating, setRating] = useState<number | null>(userBook.rating,)
  const [startedAt, setStartedAt] = useState(userBook.startedAt ?? '')
  const [finishedAt, setFinishedAt] = useState(userBook.finishedAt ?? '')
  const [personalSummary, setPersonalSummary] = useState(
    userBook.personalSummary ?? '',
  )
  const [personalReview, setPersonalReview] = useState(
    userBook.personalReview ?? '',
  )
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')

    if (startedAt && finishedAt && finishedAt < startedAt) {
      setError('The finish date cannot be earlier than the start date.')
      return
    }

    const today = new Date().toISOString().split('T')[0]

    if ((startedAt && startedAt > today) || (finishedAt && finishedAt > today)) {
      setError('Dates cannot be in the future.')
      return
    }

    const request: UserBookUpdateRequest = {
      status,
      rating,
      startedAt: startedAt || null,
      finishedAt: finishedAt || null,
      personalSummary: personalSummary.trim() || null,
      personalReview: personalReview.trim() || null,
    }

    setLoading(true)

    try {
      await updateLibraryEntry(userBook.id, request)
      onUpdated()
      onClose()
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const message = err.response?.data?.message
        setError(
          typeof message === 'string'
            ? message
            : 'Unable to update this book. Please check the details and try again.',
        )
      } else {
        setError('Something went wrong. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-book-title"
        className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2
              id="edit-book-title"
              className="text-2xl font-bold text-stone-900"
            >
              Edit book
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Update your reading details for {userBook.bookTitle}.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close form"
            className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="edit-status"
              className="mb-1 block text-sm font-medium text-stone-700"
            >
              Reading status
            </label>
            <select
              id="edit-status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as ReadingStatus)
              }
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2"
            >
              {statuses.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-stone-700">
               Rating
            </label>

            <StarRating
              value={rating}
              onChange={setRating}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="edit-started-at"
                className="mb-1 block text-sm font-medium text-stone-700"
              >
                Started reading
              </label>
              <input
                id="edit-started-at"
                type="date"
                value={startedAt}
                onChange={(event) => setStartedAt(event.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2"
              />
            </div>

            <div>
              <label
                htmlFor="edit-finished-at"
                className="mb-1 block text-sm font-medium text-stone-700"
              >
                Finished reading
              </label>
              <input
                id="edit-finished-at"
                type="date"
                value={finishedAt}
                onChange={(event) => setFinishedAt(event.target.value)}
                className="w-full rounded-lg border border-stone-300 px-3 py-2"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-summary"
              className="mb-1 block text-sm font-medium text-stone-700"
            >
              Personal summary
            </label>
            <textarea
              id="edit-summary"
              value={personalSummary}
              onChange={(event) => setPersonalSummary(event.target.value)}
              rows={3}
              className="w-full rounded-lg border border-stone-300 px-3 py-2"
              placeholder="Your summary of the book..."
            />
          </div>

          <div>
            <label
              htmlFor="edit-review"
              className="mb-1 block text-sm font-medium text-stone-700"
            >
              Personal review
            </label>
            <textarea
              id="edit-review"
              value={personalReview}
              onChange={(event) => setPersonalReview(event.target.value)}
              rows={3}
              className="w-full rounded-lg border border-stone-300 px-3 py-2"
              placeholder="What did you think of this book?"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-emerald-800 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Saving...' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}