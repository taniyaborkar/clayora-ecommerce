import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Eye } from 'lucide-react'
import { ticketService } from '@/services/ticketService'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

const STATUS_COLORS = {
  OPEN:        'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  IN_PROGRESS: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  CLOSED:      'bg-sand text-warmgray dark:bg-dark-border dark:text-dark-text/70',
}

function formatDate(val) {
  if (!val) return '—'
  const d = Array.isArray(val) ? new Date(val[0], val[1] - 1, val[2], val[3] ?? 0, val[4] ?? 0) : new Date(val)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function AccountTicketsPage() {
  const [data,      setData]     = useState(null)
  const [loading,   setLoading]  = useState(true)
  const [showForm,  setShowForm] = useState(false)
  const [form,      setForm]     = useState({ subject: '', message: '' })
  const [submitting, setSub]     = useState(false)
  const [page,      setPage]     = useState(0)

  const load = (p = page) => {
    setLoading(true)
    ticketService.getMyTickets({ page: p, size: 10 })
      .then(setData).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [page]) // eslint-disable-line

  async function handleSubmit(e) {
    e.preventDefault()
    setSub(true)
    try {
      await ticketService.create(form)
      setForm({ subject: '', message: '' })
      setShowForm(false)
      load(0)
    } catch { /* handled */ }
    finally { setSub(false) }
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text">Support Tickets</h1>
          <p className="text-sm text-warmgray dark:text-dark-text/60 mt-0.5">
            Submit a request and we'll respond as soon as possible.
          </p>
        </div>
        <Button variant="primary" className="gap-2 shrink-0" onClick={() => setShowForm((s) => !s)}>
          <Plus size={14} /> New Ticket
        </Button>
      </div>

      {/* New ticket form */}
      {showForm && (
        <form onSubmit={handleSubmit}
              className="bg-cream dark:bg-dark-card rounded-card shadow-card p-6 flex flex-col gap-4">
          <h2 className="font-serif text-base text-charcoal dark:text-dark-text">New Ticket</h2>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-taupe">Subject</span>
            <input type="text" required maxLength={255}
              value={form.subject} onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              className="input-clay" placeholder="Brief description of your issue" />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-taupe">Message</span>
            <textarea required rows={4}
              value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              className="input-clay resize-none" placeholder="Describe your issue in detail…" />
          </label>
          <div className="flex gap-3">
            <Button type="submit" variant="primary" disabled={submitting} className="gap-2">
              {submitting ? 'Submitting…' : 'Submit Ticket'}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
          </div>
        </form>
      )}

      {/* Ticket list */}
      <div className="bg-cream dark:bg-dark-card rounded-card shadow-card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-12"><Spinner size="lg" /></div>
        ) : !data?.content?.length ? (
          <p className="text-center text-sm text-warmgray dark:text-dark-text/60 py-12">
            No tickets yet. Click "New Ticket" to get started.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-sans">
                <thead>
                  <tr className="border-b border-beige dark:border-dark-border text-left">
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Ticket</th>
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Status</th>
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Date</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige dark:divide-dark-border">
                  {data.content.map((t) => (
                    <tr key={t.id}>
                      <td className="px-5 py-3">
                        <p className="text-charcoal dark:text-dark-text font-medium">{t.subject}</p>
                        <p className="text-xs text-taupe">{t.ticketNumber}</p>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-pill text-xs font-medium
                          ${STATUS_COLORS[t.status]}`}>
                          {t.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-taupe">{formatDate(t.createdAt)}</td>
                      <td className="px-5 py-3 text-right">
                        <Link to={`/account/tickets/${t.id}`}
                              className="inline-flex items-center gap-1 text-xs text-terracotta hover:underline">
                          <Eye size={12} /> View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {data.totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-beige dark:border-dark-border">
                <p className="text-xs text-taupe">{data.totalElements} ticket{data.totalElements !== 1 ? 's' : ''}</p>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" disabled={data.first} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                  <span className="text-xs text-warmgray self-center px-1">{page + 1} / {data.totalPages}</span>
                  <Button variant="secondary" size="sm" disabled={data.last} onClick={() => setPage((p) => p + 1)}>Next</Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
