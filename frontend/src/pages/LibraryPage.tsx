import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  BookOpen,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  X,
} from 'lucide-react'
import axios from 'axios'

import { useAuth } from '../context/AuthContext'
import { getLibrary } from '../services/libraryService'
import BookCard from '../components/BookCard'
import AddBookForm from '../components/AddBookForm'
import type { ReadingStatus, UserBook } from '../types/book'

const filters: { label: string; value: ReadingStatus | 'ALL' }[] = [
  { label: 'All books', value: 'ALL' },
  { label: 'Want to read', value: 'WANT_TO_READ' },
  { label: 'Currently reading', value: 'CURRENTLY_READING' },
  { label: 'Read', value: 'READ' },
  { label: 'On hold', value: 'ON_HOLD' },
  { label: 'Dropped', value: 'DROPPED' },
]

export default function LibraryPage() {
  const { user, logout } = useAuth()

  const [books, setBooks] = useState<UserBook[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showAddBook, setShowAddBook] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] =
    useState<ReadingStatus | 'ALL'>('ALL')

  const loadLibrary = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const result = await getLibrary()
      setBooks(result)
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        logout()
        return
      }

      setError('Unable to load your library. Please try again.')
    } finally {
      setLoading(false)
    }
  }, [logout])

  useEffect(() => {
    void loadLibrary()
  }, [loadLibrary])

  const filteredBooks = useMemo(() => {
    const query = search.trim().toLowerCase()

    return books.filter((book) => {
      const matchesStatus =
        statusFilter === 'ALL' || book.status === statusFilter

      const matchesSearch =
        !query ||
        book.bookTitle.toLowerCase().includes(query) ||
        book.bookAuthor.toLowerCase().includes(query)

      return matchesStatus && matchesSearch
    })
  }, [books, search, statusFilter])

  const handleBookAdded = async () => {
    setShowAddBook(false)
    await loadLibrary()
  }

  return (
    <main className="min-h-screen bg-stone-100">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <BookOpen className="text-emerald-800" size={28} />
            <span className="text-xl font-bold text-stone-900">
              SpringBook
            </span>
          </div>

          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-stone-600 hover:bg-stone-100"
          >
            <LogOut size={17} />
            Log out
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-stone-900">
              My Library
            </h1>

            <p className="mt-2 text-stone-600">
              Welcome back, {user?.displayName}.
            </p>
          </div>

          <button
            onClick={() => setShowAddBook(true)}
            className="flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-3 font-semibold text-white transition hover:bg-emerald-900"
          >
            <Plus size={18} />
            Add a book
          </button>
        </div>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by title or author..."
              aria-label="Search your library"
              className="w-full rounded-lg border border-stone-300 bg-white py-3 pl-10 pr-10 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
            />

            {search && (
              <button
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as ReadingStatus | 'ALL')
            }
            aria-label="Filter books by reading status"
            className="rounded-lg border border-stone-300 bg-white px-4 py-3 text-stone-700 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-100"
          >
            {filters.map((filter) => (
              <option key={filter.value} value={filter.value}>
                {filter.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-8">
          {loading ? (
            <p className="py-12 text-center text-stone-500">
              Loading your library...
            </p>
          ) : error ? (
            <div className="rounded-xl bg-red-50 p-6 text-center text-red-700">
              <p>{error}</p>

              <button
                onClick={() => void loadLibrary()}
                className="mt-4 inline-flex items-center gap-2 font-semibold"
              >
                <RefreshCw size={16} />
                Try again
              </button>
            </div>
          ) : books.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
              <BookOpen
                className="mx-auto text-emerald-800"
                size={44}
              />

              <h2 className="mt-4 text-xl font-semibold text-stone-800">
                Your library is empty
              </h2>

              <p className="mt-2 text-stone-500">
                Add your first book to start building your collection.
              </p>

              <button
                onClick={() => setShowAddBook(true)}
                className="mt-6 rounded-lg bg-emerald-800 px-5 py-3 font-semibold text-white hover:bg-emerald-900"
              >
                Add your first book
              </button>
            </div>
          ) : filteredBooks.length === 0 ? (
            <div className="rounded-xl bg-white px-6 py-12 text-center">
              <p className="font-medium text-stone-800">
                No books match your search.
              </p>
              <button
                onClick={() => {
                  setSearch('')
                  setStatusFilter('ALL')
                }}
                className="mt-3 text-sm font-semibold text-emerald-800 hover:underline"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <p className="mb-5 text-sm text-stone-500">
                Showing {filteredBooks.length} of {books.length}{' '}
                {books.length === 1 ? 'book' : 'books'}
              </p>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredBooks.map((book) => (
                  <BookCard
                    key={book.id}
                    userBook={book}
                    onUpdated={loadLibrary}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {showAddBook && (
        <AddBookForm
          onClose={() => setShowAddBook(false)}
          onAdded={handleBookAdded}
        />
      )}
    </main>
  )
}