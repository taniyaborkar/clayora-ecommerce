import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import { ticketService } from '@/services/ticketService'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

const STATUS_COLORS = {
  OPEN:        'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  IN_PROGRESS: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  CLOSED:      'bg-sand text-warmgray dark:bg-dark-border dark:text-dark-text/70',
}

const STATUSES = ['OPEN', 'IN_PROGRESS', 'CLOSED']

function formatDateTime(val) {
  if (!val) return '—'
  const d = Array.isArray(val)
    ? new Date(val[0], val[1] - 1, val[2], val[3] ?? 0, val[4] ?? 0)
    : new Date(val)
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export default function AdminTicketDetailPage() {
  const { id } = useParams()
  const [ticket,  setTicket]  = useState(null)
  const [loading, setLoading] = useState(true)
  const [reply,   setReply]   = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    ticketService.getAdminById(id).then(setTicket).finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [ticket?.messages?.length])

  async function handleSend(e) {
    e.preventDefault()
    if (!reply.trim()) return
    setSending(true)
    try {
      const updated = await ticketService.replyAsStaff(id, { message: reply.trim() })
      setTicket(updated)
      setReply('')
    } catch { /* handled */ }
    finally { setSending(false) }
  }

  async function handleStatusChange(newStatus) {
    try {
      const updated = await ticketService.updateStatus(id, newStatus)
      setTicket(updated)
    } catch { /* handled */ }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>
  if (!ticket) return <div className="text-center py-20 text-warmgray">Ticket not found.</div>

  return (
    <div className="max-w-2xl flex flex-col gap-6">
      <div>
        <Link to="/admin/support"
              className="inline-flex items-center gap-1.5 text-sm text-warmgray hover:text-terracotta
                         dark:text-dark-text/60 dark:hover:text-terracotta transition-colors mb-4">
          <ArrowLeft size={14} /> Back to Support
        </Link>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-serif text-xl text-charcoal dark:text-dark-text">{ticket.subject}</h1>
            <p className="text-xs text-taupe mt-0.5">{ticket.ticketNumber} · {ticket.userName} ({ticket.userEmail})</p>
          </div>
          {/* Status selector */}
          <select
            value={ticket.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className={`text-xs font-medium px-2.5 py-1 rounded-pill border-0 cursor-pointer
                        focus:outline-none ${STATUS_COLORS[ticket.status]}`}
          >
            {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
          </select>
        </div>
      </div>

      {/* Messages thread */}
      <div className="bg-cream dark:bg-dark-card rounded-card shadow-card p-5 flex flex-col gap-4">
        {ticket.messages.map((msg) => {
          const isStaff = msg.staffReply
          return (
            <div key={msg.id} className={`flex flex-col gap-1 ${isStaff ? 'items-end' : 'items-start'}`}>
              <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm font-sans leading-relaxed
                ${isStaff
                  ? 'bg-terracotta text-cream rounded-br-sm'
                  : 'bg-sand dark:bg-dark-bg text-charcoal dark:text-dark-text rounded-bl-sm'
                }`}>
                {msg.message}
              </div>
              <span className="text-[10px] text-taupe px-1">
                {isStaff ? `${msg.senderName} (staff)` : msg.senderName} · {formatDateTime(msg.createdAt)}
              </span>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Reply box */}
      {ticket.status === 'CLOSED' ? (
        <p className="text-sm text-center text-taupe italic">This ticket is closed.</p>
      ) : (
        <form onSubmit={handleSend} className="flex gap-3 items-end">
          <textarea rows={2} value={reply} onChange={(e) => setReply(e.target.value)}
            placeholder="Write a staff reply…" className="input-clay flex-1 resize-none text-sm" />
          <Button type="submit" variant="primary" disabled={sending || !reply.trim()} className="gap-1.5 shrink-0">
            <Send size={14} /> Reply
          </Button>
        </form>
      )}
    </div>
  )
}
