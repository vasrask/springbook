import { useState } from 'react'
import { useNavigate } from 'react-router'
import { BookOpen, Pencil } from 'lucide-react'

import type { UserBook } from '../types/book'
import EditBookForm from './EditBookForm'

interface BookCardProps {
  userBook: UserBook
  onUpdated: () => void
}

const statusLabels: Record<UserBook['status'], string> = {
  WANT_TO_READ: 'Want to read',
  CURRENTLY_READING: 'Currently reading',
  READ: 'Read',
  ON_HOLD: 'On hold',
  DROPPED: 'Dropped',
}

export default function BookCard({
  userBook,
  onUpdated,
}: BookCardProps) {
  const navigate = useNavigate()
  const [imageFailed, setImageFailed] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const openDetails = () => {
    navigate(`/library/${userBook.id}`)
  }

  return (
    <>
      <article
        onClick={openDetails}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            openDetails()
          }
        }}
        role="link"
        tabIndex={0}
        aria-label={`View details for ${userBook.bookTitle}`}
        className="cursor-pointer overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-700"
      >
        <div className="flex h-56 items-center justify-center bg-emerald-50">
          {userBook.coverUrl && !imageFailed ? (
            <img
              src={userBook.coverUrl}
              alt={`Cover of ${userBook.bookTitle}`}
              onError={() => setImageFailed(true)}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-3">
              <BookOpen size={48} className="text-emerald-800" />
              <span className="max-w-[80%] text-center text-sm font-medium text-emerald-900">
                {userBook.bookTitle}
              </span>
            </div>
          )}
        </div>

        <div className="p-4">
          <h3 className="line-clamp-2 font-semibold text-stone-900">
            {userBook.bookTitle}
          </h3>

          <p className="mt-1 text-sm text-stone-500">
            {userBook.bookAuthor}
          </p>

          <div className="mt-4">
            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
              {statusLabels[userBook.status]}
            </span>
          </div>

          {userBook.rating !== null && (
            <p
              className="mt-3 text-sm text-amber-600"
              aria-label={`Rating: ${userBook.rating} out of 5`}
            >
              {'★'.repeat(userBook.rating)}
              {'☆'.repeat(5 - userBook.rating)}
            </p>
          )}

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation()
              setIsEditing(true)
            }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-800 px-4 py-2 text-sm font-medium text-emerald-800 transition hover:bg-emerald-50"
          >
            <Pencil size={16} />
            Edit
          </button>
        </div>
      </article>

      {isEditing && (
        <EditBookForm
          userBook={userBook}
          onClose={() => setIsEditing(false)}
          onUpdated={onUpdated}
        />
      )}
    </>
  )
}