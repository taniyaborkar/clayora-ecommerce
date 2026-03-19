import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { CheckCircle, Eye, EyeOff } from 'lucide-react'
import AuthLayout from '@/components/layout/AuthLayout'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'
import api from '@/lib/axios'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [showPassword, setShowPassword] = useState(false)
  const [done, setDone] = useState(false)
  const [serverError, setServerError] = useState('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm()

  if (!token) {
    return (
      <AuthLayout title="Invalid link">
        <p className="text-center text-sm text-warmgray">
          This password reset link is invalid or has expired.{' '}
          <Link to="/forgot-password" className="text-terracotta hover:underline">
            Request a new one
          </Link>
        </p>
      </AuthLayout>
    )
  }

  const onSubmit = async (data) => {
    setServerError('')
    try {
      await api.post('/auth/reset-password', { token, newPassword: data.newPassword })
      setDone(true)
      setTimeout(() => navigate('/login'), 3000)
    } catch (err) {
      setServerError(
        err.response?.data?.message || 'This link may have expired. Please request a new one.'
      )
    }
  }

  if (done) {
    return (
      <AuthLayout>
        <div className="flex flex-col items-center text-center gap-4 py-4">
          <CheckCircle className="text-terracotta" size={44} strokeWidth={1.5} />
          <h2 className="font-serif text-2xl text-charcoal dark:text-dark-text">
            Password updated!
          </h2>
          <p className="text-sm text-warmgray dark:text-dark-text/70">
            Your password has been reset. Redirecting you to sign in…
          </p>
          <Link to="/login" className="text-sm text-terracotta hover:underline font-medium">
            Sign in now
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Set new password"
      subtitle="Choose a strong password for your account"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>

        <div className="relative">
          <Input
            label="New password"
            type={showPassword ? 'text' : 'password'}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            error={errors.newPassword?.message}
            {...register('newPassword', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
            })}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-[2.35rem] text-taupe hover:text-charcoal transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>

        {serverError && (
          <p className="text-sm text-red-500 text-center -mt-1">{serverError}</p>
        )}

        <Button type="submit" loading={isSubmitting} className="w-full mt-1">
          Reset password
        </Button>
      </form>
    </AuthLayout>
  )
}
