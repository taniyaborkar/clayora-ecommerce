import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { CheckCircle } from 'lucide-react'
import AuthLayout from '@/components/layout/AuthLayout'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import api from '@/lib/axios'

export default function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  const onSubmit = async (data) => {
    setServerError('')
    try {
      await api.post('/auth/forgot-password', data)
      setSubmitted(true)
    } catch {
      // Even on network errors, show success to prevent email enumeration
      setSubmitted(true)
    }
  }

  if (submitted) {
    return (
      <AuthLayout>
        <div className="flex flex-col items-center text-center gap-4 py-4">
          <CheckCircle className="text-terracotta" size={44} strokeWidth={1.5} />
          <h2 className="font-serif text-2xl text-charcoal dark:text-dark-text">
            Check your inbox
          </h2>
          <p className="text-sm text-warmgray dark:text-dark-text/70 max-w-xs leading-relaxed">
            If an account exists with that email, we&apos;ve sent you a password reset link.
            The link expires in 30 minutes.
          </p>
          <Link to="/login" className="text-sm text-terracotta hover:underline font-medium mt-2">
            Back to sign in
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a reset link"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>

        <Input
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email', {
            required: 'Email is required',
            pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
          })}
        />

        {serverError && (
          <p className="text-sm text-red-500 text-center -mt-1">{serverError}</p>
        )}

        <Button type="submit" loading={isSubmitting} className="w-full mt-1">
          Send reset link
        </Button>

        <Link
          to="/login"
          className="text-center text-sm text-warmgray hover:text-terracotta transition-colors mt-1"
        >
          Back to sign in
        </Link>
      </form>
    </AuthLayout>
  )
}
