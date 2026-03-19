import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { faqService } from '@/services/faqService'
import Button from '@/components/ui/Button'
import Spinner from '@/components/ui/Spinner'

export default function AdminFaqPage() {
  const [faqs,     setFaqs]     = useState([])
  const [loading,  setLoading]  = useState(true)
  const [deleteId, setDeleteId] = useState(null)

  const load = () => {
    setLoading(true)
    faqService.getAll().then(setFaqs).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  async function handleDelete(id) {
    if (!window.confirm('Delete this FAQ?')) return
    setDeleteId(id)
    try {
      await faqService.delete(id)
      setFaqs((f) => f.filter((x) => x.id !== id))
    } catch { /* handled */ }
    finally { setDeleteId(null) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text">FAQs</h1>
          <p className="text-sm text-warmgray dark:text-dark-text/60 mt-0.5">
            Manage frequently asked questions shown on the public FAQ page.
          </p>
        </div>
        <Link to="/admin/faq/new">
          <Button variant="primary" className="gap-2">
            <Plus size={14} /> Add FAQ
          </Button>
        </Link>
      </div>

      <div className="bg-cream dark:bg-dark-card rounded-card shadow-card overflow-hidden">
        {loading ? (
          <div className="flex justify-center py-16"><Spinner size="lg" /></div>
        ) : !faqs.length ? (
          <p className="text-center text-sm text-warmgray dark:text-dark-text/60 py-16">
            No FAQs yet. Add the first one.
          </p>
        ) : (
          <table className="w-full text-sm font-sans">
            <thead>
              <tr className="border-b border-beige dark:border-dark-border text-left">
                <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Question</th>
                <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60">Category</th>
                <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60 text-center">Order</th>
                <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60 text-center">Status</th>
                <th className="px-5 py-3 font-medium text-warmgray dark:text-dark-text/60"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-beige dark:divide-dark-border">
              {faqs.map((faq) => (
                <tr key={faq.id} className="hover:bg-sand/40 dark:hover:bg-dark-bg/40 transition-colors">
                  <td className="px-5 py-3 text-charcoal dark:text-dark-text max-w-xs truncate">
                    {faq.question}
                  </td>
                  <td className="px-5 py-3 text-warmgray dark:text-dark-text/70">{faq.category}</td>
                  <td className="px-5 py-3 text-center text-taupe">{faq.sortOrder}</td>
                  <td className="px-5 py-3 text-center">
                    <span className={`inline-block px-2 py-0.5 rounded-pill text-xs font-medium
                      ${faq.published
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                        : 'bg-sand text-warmgray dark:bg-dark-border dark:text-dark-text/70'
                      }`}>
                      {faq.published ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <Link to={`/admin/faq/${faq.id}/edit`}
                            className="p-1.5 rounded hover:bg-sand dark:hover:bg-dark-bg text-warmgray
                                       hover:text-terracotta transition-colors">
                        <Pencil size={14} />
                      </Link>
                      <button
                        onClick={() => handleDelete(faq.id)}
                        disabled={deleteId === faq.id}
                        className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-warmgray
                                   hover:text-red-600 transition-colors disabled:opacity-50">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
