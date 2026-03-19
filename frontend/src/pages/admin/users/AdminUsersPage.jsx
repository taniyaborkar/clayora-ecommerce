import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, UserCheck, UserX } from 'lucide-react'
import { adminUserService } from '@/services/adminUserService'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

const ROLE_COLORS = {
  USER:        'bg-sand text-warmgray dark:bg-dark-border dark:text-dark-text/70',
  EDITOR:      'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  SUPER_ADMIN: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
}

const ROLES = ['USER', 'EDITOR', 'SUPER_ADMIN']

function formatDate(val) {
  if (!val) return '—'
  const d = Array.isArray(val) ? new Date(val[0], val[1] - 1, val[2]) : new Date(val)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function AdminUsersPage() {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionId, setActionId] = useState(null)   // id of user being acted on
  const [searchParams, setSearchParams] = useSearchParams()

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const result = await adminUserService.getAll(Object.fromEntries(searchParams.entries()))
      setData(result)
    } catch { /* handled by interceptor */ }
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

  async function handleBlock(user) {
    setActionId(user.id)
    try {
      const updated = await adminUserService.setBlocked(user.id, !user.blocked)
      setData((d) => ({ ...d, content: d.content.map((u) => u.id === updated.id ? updated : u) }))
    } catch { /* handled */ }
    finally { setActionId(null) }
  }

  async function handleRoleChange(user, newRole) {
    if (newRole === user.role) return
    setActionId(user.id)
    try {
      const updated = await adminUserService.setRole(user.id, newRole)
      setData((d) => ({ ...d, content: d.content.map((u) => u.id === updated.id ? updated : u) }))
    } catch { /* handled */ }
    finally { setActionId(null) }
  }

  const page    = parseInt(searchParams.get('page') ?? '0')
  const search  = searchParams.get('search') ?? ''
  const role    = searchParams.get('role') ?? ''
  const blocked = searchParams.get('blocked') ?? ''

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text">Users</h1>
        <p className="text-sm text-warmgray dark:text-dark-text/60 mt-0.5">
          Manage registered accounts, roles, and access.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-cream dark:bg-dark-card rounded-card shadow-card p-4 mb-5
                      flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[180px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe pointer-events-none" />
          <input
            type="text"
            placeholder="Search name or email…"
            value={search}
            onChange={(e) => setParam('search', e.target.value)}
            className="input-clay pl-8 w-full text-sm"
          />
        </div>
        <select
          value={role}
          onChange={(e) => setParam('role', e.target.value)}
          className="input-clay text-sm min-w-[130px]"
        >
          <option value="">All roles</option>
          {ROLES.map((r) => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
        </select>
        <select
          value={blocked}
          onChange={(e) => setParam('blocked', e.target.value)}
          className="input-clay text-sm min-w-[130px]"
        >
          <option value="">All statuses</option>
          <option value="false">Active</option>
          <option value="true">Blocked</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-cream dark:bg-dark-card rounded-card shadow-card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : !data?.content?.length ? (
          <p className="text-center text-warmgray dark:text-dark-text/60 py-16 text-sm">
            No users found.
          </p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-sans">
                <thead>
                  <tr className="border-b border-beige dark:border-dark-border text-left">
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Name</th>
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Email</th>
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Role</th>
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Status</th>
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Joined</th>
                    <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-beige dark:divide-dark-border">
                  {data.content.map((user) => (
                    <tr key={user.id} className="hover:bg-sand/40 dark:hover:bg-dark-bg/40 transition-colors">
                      <td className="px-5 py-3 text-charcoal dark:text-dark-text font-medium">
                        {user.fullName}
                      </td>
                      <td className="px-5 py-3 text-warmgray dark:text-dark-text/70 break-all">
                        {user.email}
                      </td>
                      <td className="px-5 py-3">
                        <select
                          value={user.role}
                          disabled={actionId === user.id}
                          onChange={(e) => handleRoleChange(user, e.target.value)}
                          className={`text-xs font-medium px-2 py-0.5 rounded-pill border-0
                                      cursor-pointer focus:outline-none ${ROLE_COLORS[user.role]}`}
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>{r.replace('_', ' ')}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-pill text-xs font-medium
                          ${user.blocked
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          }`}>
                          {user.blocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-warmgray dark:text-dark-text/60">
                        {formatDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-3">
                        <button
                          onClick={() => handleBlock(user)}
                          disabled={actionId === user.id}
                          title={user.blocked ? 'Unblock user' : 'Block user'}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-pill text-xs
                                      font-medium transition-colors disabled:opacity-50
                            ${user.blocked
                              ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400'
                              : 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400'
                            }`}
                        >
                          {actionId === user.id
                            ? <Spinner size="sm" />
                            : user.blocked
                              ? <><UserCheck size={11} /> Unblock</>
                              : <><UserX size={11} /> Block</>
                          }
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-beige dark:border-dark-border">
                <p className="text-xs text-taupe">
                  {data.totalElements} user{data.totalElements !== 1 ? 's' : ''}
                </p>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" disabled={data.first}
                          onClick={() => setPage(page - 1)}>
                    Previous
                  </Button>
                  <span className="text-xs text-warmgray self-center px-1">
                    {page + 1} / {data.totalPages}
                  </span>
                  <Button variant="secondary" size="sm" disabled={data.last}
                          onClick={() => setPage(page + 1)}>
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
