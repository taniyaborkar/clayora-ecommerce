import { useState, useEffect, useCallback } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Eye } from 'lucide-react'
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
  const d = Array.isArray(val) ? new Date(val[0], val[1] - 1, val[2]) : new Date(val)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function AdminSupportPage() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [searchParams, setSearchParams] = useSearchParams()

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const result = await ticketService.getAdminAll(Object.fromEntries(searchParams.entries()))
      setData(result)
    } catch { /* handled */ }
    finally { setLoading(false) }
  }, [searchParams])

  useEffect(() => { fetch() }, [fetch])

  const setParam = (key, val) => setSearchParams((prev) => {
    const n = new URLSearchParams(prev)
    if (val) n.set(key, val); else n.delete(key)
    n.delete('page')
    return n
  })

  const setPage = (p) => setSearchParams((prev) => {
    const n = new URLSearchParams(prev)
    n.set('page', p)
    return n
  })

  const page   = parseInt(searchParams.get('page') ?? '0')
  const status = searchParams.get('status') ?? ''

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text">Support Tickets</h1>
        <p className="text-sm text-warmgray dark:text-dark-text/60 mt-0.5">
          View and respond to customer support requests.
        </p>
      </div>

      {/* Filter */}
      <div className="bg-cream dark:bg-dark-card rounded-card shadow-card p-4 mb-5 flex gap-3">
        <select value={status} onChange={(e) => setParam('status', e.target.value)}
                className="input-clay text-sm min-w-[150px]">
          <option value="">All statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-cream dark:bg-dark-card rounded-card shadow-card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : !data?.content?.length ? (
          <p className="text-center text-sm text-warmgray dark:text-dark-text/60 py-16">
            No tickets found.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-sans">
                <thead>
                  <tr className="border-b border-beige dark:border-dark-border text-left">
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Ticket</th>
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Customer</th>
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Status</th>
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Messages</th>
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Date</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige dark:divide-dark-border">
                  {data.content.map((t) => (
                    <tr key={t.id} className="hover:bg-sand/40 dark:hover:bg-dark-bg/40 transition-colors">
                      <td className="px-5 py-3">
                        <p className="text-charcoal dark:text-dark-text font-medium">{t.subject}</p>
                        <p className="text-xs text-taupe">{t.ticketNumber}</p>
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-charcoal dark:text-dark-text">{t.userName}</p>
                        <p className="text-xs text-taupe">{t.userEmail}</p>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-pill text-xs font-medium
                          ${STATUS_COLORS[t.status]}`}>
                          {t.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-center text-taupe">{t.messageCount}</td>
                      <td className="px-5 py-3 text-taupe">{formatDate(t.createdAt)}</td>
                      <td className="px-5 py-3 text-right">
                        <Link to={`/admin/support/${t.id}`}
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
                  <Button variant="secondary" size="sm" disabled={data.first} onClick={() => setPage(page - 1)}>Previous</Button>
                  <span className="text-xs text-warmgray self-center px-1">{page + 1} / {data.totalPages}</span>
                  <Button variant="secondary" size="sm" disabled={data.last} onClick={() => setPage(page + 1)}>Next</Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
