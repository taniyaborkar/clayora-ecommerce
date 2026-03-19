import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { faqService } from '@/services/faqService'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

const EMPTY = { question: '', answer: '', category: 'General', sortOrder: 0, published: true }

export default function AdminFaqFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(id)

  const [form,    setForm]    = useState(EMPTY)
  const [loading, setLoading] = useState(isEdit)
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState(null)

  useEffect(() => {
    if (!isEdit) return
    faqService.getById(id)
      .then((f) => setForm({
        question: f.question,
        answer:   f.answer,
        category: f.category,
        sortOrder: f.sortOrder,
        published: f.published,
      }))
      .catch(() => setError('Failed to load FAQ.'))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const payload = { ...form, sortOrder: Number(form.sortOrder) }
      if (isEdit) {
        await faqService.update(id, payload)
      } else {
        await faqService.create(payload)
      }
      navigate('/admin/faq')
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Failed to save FAQ.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Spinner size="lg" /></div>

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text mb-8">
        {isEdit ? 'Edit FAQ' : 'Add FAQ'}
      </h1>

      <form onSubmit={handleSubmit}
            className="bg-cream dark:bg-dark-card rounded-card shadow-card p-6 flex flex-col gap-5">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-taupe">Question <span className="text-red-500">*</span></span>
          <input type="text" name="question" required maxLength={500}
            value={form.question} onChange={handleChange} className="input-clay" />
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="text-taupe">Answer <span className="text-red-500">*</span></span>
          <textarea name="answer" required rows={5}
            value={form.answer} onChange={handleChange}
            className="input-clay resize-y" />
        </label>

        <div className="grid grid-cols-2 gap-5">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-taupe">Category</span>
            <input type="text" name="category" maxLength={100}
              value={form.category} onChange={handleChange} className="input-clay" />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="text-taupe">Sort Order</span>
            <input type="number" name="sortOrder" min={0}
              value={form.sortOrder} onChange={handleChange} className="input-clay" />
          </label>
        </div>

        <label className="flex items-center gap-2.5 text-sm cursor-pointer select-none">
          <input type="checkbox" name="published" checked={form.published} onChange={handleChange}
            className="w-4 h-4 rounded accent-terracotta" />
          <span className="text-charcoal dark:text-dark-text">Published (visible on FAQ page)</span>
        </label>

        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}

        <div className="flex gap-3 pt-2">
          <Button type="submit" variant="primary" disabled={saving} className="gap-2">
            {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create FAQ'}
          </Button>
          <Button type="button" variant="ghost" onClick={() => navigate('/admin/faq')}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
