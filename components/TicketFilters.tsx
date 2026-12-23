'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { STATUS_OPTIONS } from '@/lib/status'
import type { TicketStatus } from '@/lib/types'

type StatusFilter = TicketStatus | 'all'

export function TicketFilters({
  status,
  query,
}: {
  status: StatusFilter
  query: string
}) {
  const router = useRouter()
  const formRef = useRef<HTMLFormElement>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>(status)
  const [searchQuery, setSearchQuery] = useState(query)

  function cancelPendingSearch() {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
  }, [])

  useEffect(() => {
    setSelectedStatus(status)
    setSearchQuery(query)
  }, [status, query])

  function submitFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    cancelPendingSearch()

    const formData = new FormData(event.currentTarget)
    const params = new URLSearchParams()
    const selectedStatus = formData.get('status')
    const queryValue = formData.get('q')

    if (typeof selectedStatus === 'string' && selectedStatus !== 'all') {
      params.set('status', selectedStatus)
    }
    if (typeof queryValue === 'string' && queryValue.trim()) {
      params.set('q', queryValue.trim())
    }

    const queryString = params.toString()
    router.push(queryString ? `/tickets?${queryString}` : '/tickets')
  }

  function handleSearchChange() {
    cancelPendingSearch()
    timeoutRef.current = setTimeout(() => {
      formRef.current?.requestSubmit()
    }, 400)
  }

  return (
    <form
      ref={formRef}
      className="toolbar card ticket-filters"
      action="/tickets"
      method="get"
      onSubmit={submitFilters}
    >
      <label>
        Status
        <select
          name="status"
          value={selectedStatus}
          onChange={(event) => {
            const value = event.currentTarget.value
            const nextStatus =
              value === 'all'
                ? 'all'
                : STATUS_OPTIONS.find((option) => option.value === value)?.value
            if (!nextStatus) return

            setSelectedStatus(nextStatus)
            cancelPendingSearch()
            formRef.current?.requestSubmit()
          }}
        >
          <option value="all">All</option>
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </label>
      <label className="ticket-search">
        Search tickets
        <input
          type="search"
          name="q"
          value={searchQuery}
          placeholder="Search title..."
          onChange={(event) => {
            setSearchQuery(event.currentTarget.value)
            handleSearchChange()
          }}
        />
      </label>
      <button type="submit">Search</button>
    </form>
  )
}
