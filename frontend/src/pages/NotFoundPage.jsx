import { Link } from 'react-router-dom'
import Button from '@/components/ui/Button'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6
                    bg-cream dark:bg-dark-bg text-center px-6">
      <p className="font-serif text-8xl text-clay dark:text-dark-border">404</p>
      <h1 className="font-serif text-3xl text-charcoal dark:text-dark-text">
        Page not found
      </h1>
      <p className="font-sans text-sm text-warmgray dark:text-dark-text/70 max-w-xs">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/">
        <Button variant="primary">Back to home</Button>
      </Link>
    </div>
  )
}
