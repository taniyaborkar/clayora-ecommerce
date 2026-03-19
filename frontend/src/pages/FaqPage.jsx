import { useState, useEffect } from 'react'
import { ChevronDown, ChevronUp, HelpCircle, MessageSquarePlus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { faqService } from '@/services/faqService'
import Spinner from '@/components/ui/Spinner'
import { useAuthStore } from '@/store/authStore'
import { useSeoMeta } from '@/hooks/useSeoMeta'

function groupByCategory(faqs) {
  return faqs.reduce((acc, faq) => {
    const cat = faq.category || 'General'
    if (!acc[cat]) acc[cat] = []
    acc[cat].push(faq)
    return acc
  }, {})
}

function FaqItem({ faq }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-beige dark:border-dark-border last:border-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-4 py-4 text-left
                   text-charcoal dark:text-dark-text hover:text-terracotta dark:hover:text-terracotta
                   transition-colors"
      >
        <span className="font-sans text-sm font-medium">{faq.question}</span>
        {open
          ? <ChevronUp size={16} className="shrink-0 text-terracotta" />
          : <ChevronDown size={16} className="shrink-0 text-taupe" />
        }
      </button>
      {open && (
        <p className="pb-4 text-sm font-sans text-warmgray dark:text-dark-text/70 leading-relaxed
                      whitespace-pre-line">
          {faq.answer}
        </p>
      )}
    </div>
  )
}

export default function FaqPage() {
  useSeoMeta('FAQ', 'Find answers to common questions about Clayora digital downloads.')
  const [faqs,    setFaqs]    = useState([])
  const [loading, setLoading] = useState(true)
  const { isAuthenticated } = useAuthStore()

  useEffect(() => {
    faqService.getPublished().then(setFaqs).finally(() => setLoading(false))
  }, [])

  const grouped = groupByCategory(faqs)

  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <div className="flex flex-col items-center text-center mb-12">
        <HelpCircle size={36} className="text-terracotta mb-4" strokeWidth={1.5} />
        <h1 className="font-serif text-3xl text-charcoal dark:text-dark-text mb-2">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-warmgray dark:text-dark-text/60 max-w-md">
          Can't find your answer? Open a support ticket and we'll get back to you shortly.
        </p>
        {isAuthenticated && (
          <Link
            to="/account/tickets"
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-pill text-sm font-medium
                       border border-terracotta text-terracotta hover:bg-terracotta hover:text-cream
                       transition-colors"
          >
            <MessageSquarePlus size={14} /> Contact Support
          </Link>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><Spinner size="lg" /></div>
      ) : faqs.length === 0 ? (
        <p className="text-center text-warmgray dark:text-dark-text/60 py-16">
          No FAQs available yet.
        </p>
      ) : (
        <div className="flex flex-col gap-8">
          {Object.entries(grouped).map(([category, items]) => (
            <section key={category}>
              <h2 className="font-serif text-lg text-charcoal dark:text-dark-text mb-2">{category}</h2>
              <div className="bg-cream dark:bg-dark-card rounded-card shadow-card px-5">
                {items.map((faq) => <FaqItem key={faq.id} faq={faq} />)}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
