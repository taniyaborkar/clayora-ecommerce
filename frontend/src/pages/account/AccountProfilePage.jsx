import { useState } from 'react'
import { User, Lock, CheckCircle, AlertCircle } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { profileService } from '@/services/profileService'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

function formatDate(val) {
  if (!val) return '—'
  const d = Array.isArray(val) ? new Date(val[0], val[1] - 1, val[2]) : new Date(val)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })
}

function Alert({ type, message }) {
  if (!message) return null
  const isError = type === 'error'
  return (
    <div className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm
      ${isError
        ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400'
        : 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400'
      }`}>
      {isError
        ? <AlertCircle size={14} className="shrink-0" />
        : <CheckCircle size={14} className="shrink-0" />}
      {message}
    </div>
  )
}

export default function AccountProfilePage() {
  const { user, updateUser } = useAuthStore()

  // ── Profile form ────────────────────────────────────────────────────────────
  const [name,        setName]        = useState(user?.fullName ?? '')
  const [nameLoading, setNameLoading] = useState(false)
  const [nameMsg,     setNameMsg]     = useState(null)  // { type, text }

  async function handleSaveName(e) {
    e.preventDefault()
    if (!name.trim() || name.trim() === user?.fullName) return
    setNameLoading(true)
    setNameMsg(null)
    try {
      const updated = await profileService.updateMe({ fullName: name.trim() })
      updateUser({ fullName: updated.fullName })
      setNameMsg({ type: 'success', text: 'Name updated successfully.' })
    } catch (err) {
      setNameMsg({ type: 'error', text: err?.response?.data?.message ?? 'Failed to update name.' })
    } finally {
      setNameLoading(false)
    }
  }

  // ── Password form ────────────────────────────────────────────────────────────
  const [pwForm,     setPwForm]     = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [pwLoading,  setPwLoading]  = useState(false)
  const [pwMsg,      setPwMsg]      = useState(null)

  function handlePwChange(e) {
    setPwForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSavePassword(e) {
    e.preventDefault()
    setPwMsg(null)
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwMsg({ type: 'error', text: 'New passwords do not match.' })
      return
    }
    setPwLoading(true)
    try {
      await profileService.updateMe({
        currentPassword: pwForm.currentPassword,
        newPassword:     pwForm.newPassword,
      })
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPwMsg({ type: 'success', text: 'Password changed successfully.' })
    } catch (err) {
      setPwMsg({ type: 'error', text: err?.response?.data?.message ?? 'Failed to change password.' })
    } finally {
      setPwLoading(false)
    }
  }

  const roleLabel = { USER: 'Customer', EDITOR: 'Editor', SUPER_ADMIN: 'Super Admin' }

  return (
    <div className="mx-auto max-w-2xl px-6 py-10 flex flex-col gap-6">

      <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text">My Profile</h1>

      {/* ── Account info ─────────────────────────────────────────────────────── */}
      <section className="bg-cream dark:bg-dark-card rounded-card shadow-card p-6 flex flex-col gap-5">
        <div className="flex items-center gap-2.5">
          <User size={16} className="text-terracotta" />
          <h2 className="font-serif text-base text-charcoal dark:text-dark-text">Account Info</h2>
        </div>

        {/* Read-only fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-taupe mb-0.5">Email</p>
            <p className="text-charcoal dark:text-dark-text font-medium break-all">{user?.email}</p>
          </div>
          <div>
            <p className="text-taupe mb-0.5">Role</p>
            <span className="inline-block px-2 py-0.5 bg-sand dark:bg-dark-border rounded-pill
                             text-xs font-medium text-charcoal dark:text-dark-text">
              {roleLabel[user?.role] ?? user?.role}
            </span>
          </div>
          <div>
            <p className="text-taupe mb-0.5">Member since</p>
            <p className="text-charcoal dark:text-dark-text">{formatDate(user?.createdAt)}</p>
          </div>
        </div>

        {/* Editable name */}
        <form onSubmit={handleSaveName} className="flex flex-col gap-3 pt-1 border-t border-beige dark:border-dark-border">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-taupe">Full name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="input-clay"
              placeholder="Your full name"
            />
          </label>
          <Alert type={nameMsg?.type} message={nameMsg?.text} />
          <div>
            <Button
              type="submit"
              variant="primary"
              disabled={nameLoading || !name.trim() || name.trim() === user?.fullName}
              className="gap-2"
            >
              {nameLoading ? <><Spinner size="sm" /> Saving…</> : 'Save Name'}
            </Button>
          </div>
        </form>
      </section>

      {/* ── Change password ───────────────────────────────────────────────────── */}
      <section className="bg-cream dark:bg-dark-card rounded-card shadow-card p-6 flex flex-col gap-5">
        <div className="flex items-center gap-2.5">
          <Lock size={16} className="text-terracotta" />
          <h2 className="font-serif text-base text-charcoal dark:text-dark-text">Change Password</h2>
        </div>

        <form onSubmit={handleSavePassword} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-taupe">Current password</span>
            <input
              type="password"
              name="currentPassword"
              value={pwForm.currentPassword}
              onChange={handlePwChange}
              required
              autoComplete="current-password"
              className="input-clay"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-taupe">New password</span>
            <input
              type="password"
              name="newPassword"
              value={pwForm.newPassword}
              onChange={handlePwChange}
              required
              minLength={8}
              autoComplete="new-password"
              className="input-clay"
              placeholder="Minimum 8 characters"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-taupe">Confirm new password</span>
            <input
              type="password"
              name="confirmPassword"
              value={pwForm.confirmPassword}
              onChange={handlePwChange}
              required
              autoComplete="new-password"
              className="input-clay"
            />
          </label>
          <Alert type={pwMsg?.type} message={pwMsg?.text} />
          <div>
            <Button
              type="submit"
              variant="primary"
              disabled={pwLoading || !pwForm.currentPassword || !pwForm.newPassword || !pwForm.confirmPassword}
              className="gap-2"
            >
              {pwLoading ? <><Spinner size="sm" /> Saving…</> : 'Change Password'}
            </Button>
          </div>
        </form>
      </section>

    </div>
  )
}
