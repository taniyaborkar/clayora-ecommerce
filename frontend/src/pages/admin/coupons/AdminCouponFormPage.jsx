import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { ArrowLeft } from 'lucide-react'
import { couponService } from '@/services/couponService'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

// Convert a LocalDateTime value from the API (string or array) to datetime-local input format
function toDatetimeLocal(val) {
  if (!val) return ''
  // Jackson may return ISO string "2026-03-16T10:30:00" or array [2026,3,16,10,30]
  const d = Array.isArray(val)
    ? new Date(val[0], val[1] - 1, val[2], val[3] || 0, val[4] || 0)
    : new Date(val)
  if (isNaN(d.getTime())) return ''
  return d.toISOString().slice(0, 16)   // "YYYY-MM-DDTHH:mm"
}

export default function AdminCouponFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')

  const {
    register, handleSubmit, reset, control,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { type: 'PERCENTAGE', isActive: true } })

  const selectedType = useWatch({ control, name: 'type' })

  // Pre-fill for edit mode
  useEffect(() => {
    if (!isEdit) return
    couponService.getById(id)
      .then((c) => {
        reset({
          code:            c.code,
          type:            c.type,
          value:           c.value,
          minOrderAmount:  c.minOrderAmount || '',
          maxDiscount:     c.maxDiscount || '',
          usageLimit:      c.usageLimit || '',
          isActive:        c.isActive,
          expiresAt:       toDatetimeLocal(c.expiresAt),
        })
      })
      .catch(() => navigate('/admin/coupons'))
  }, [id, isEdit, reset, navigate])

  const onSubmit = async (data) => {
    setServerError('')
    const payload = {
      code:           data.code.toUpperCase().trim(),
      type:           data.type,
      value:          Number(data.value),
      minOrderAmount: data.minOrderAmount ? Number(data.minOrderAmount) : null,
      maxDiscount:    data.type === 'PERCENTAGE' && data.maxDiscount ? Number(data.maxDiscount) : null,
      usageLimit:     data.usageLimit ? Number(data.usageLimit) : null,
      isActive:       data.isActive,
      expiresAt:      data.expiresAt || null,
    }

    try {
      if (isEdit) {
        await couponService.update(id, payload)
      } else {
        await couponService.create(payload)
      }
      navigate('/admin/coupons')
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to save coupon. Please try again.')
    }
  }

  return (
    <div className="max-w-lg">
      {/* Back link */}
      <Link to="/admin/coupons"
        className="inline-flex items-center gap-1.5 text-sm text-warmgray
                   hover:text-terracotta transition-colors mb-8">
        <ArrowLeft size={15} /> Back to Coupons
      </Link>

      <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text mb-8">
        {isEdit ? 'Edit Coupon' : 'New Coupon'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>

        {/* Code */}
        <Input
          label="Coupon code *"
          placeholder="e.g. SUMMER20"
          error={errors.code?.message}
          {...register('code', {
            required: 'Code is required',
            maxLength: { value: 50, message: 'Max 50 characters' },
          })}
          onChange={(e) => {
            e.target.value = e.target.value.toUpperCase()
            register('code').onChange(e)
          }}
        />

        {/* Type */}
        <div className="flex flex-col gap-1">
          <label className="label">Discount type *</label>
          <select className="input-clay" {...register('type')}>
            <option value="PERCENTAGE">Percentage (%)</option>
            <option value="FIXED">Fixed amount (₹)</option>
          </select>
        </div>

        {/* Value + max discount row */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label={selectedType === 'PERCENTAGE' ? 'Discount % *' : 'Discount amount (₹) *'}
            type="number"
            placeholder={selectedType === 'PERCENTAGE' ? '20' : '199'}
            error={errors.value?.message}
            {...register('value', {
              required: 'Value is required',
              min: { value: 0.01, message: 'Must be > 0' },
              ...(selectedType === 'PERCENTAGE' && {
                max: { value: 100, message: 'Cannot exceed 100%' },
              }),
            })}
          />
          {selectedType === 'PERCENTAGE' && (
            <Input
              label="Max discount cap (₹)"
              type="number"
              placeholder="500"
              {...register('maxDiscount', { min: { value: 0, message: 'Must be ≥ 0' } })}
            />
          )}
        </div>

        {/* Min order + usage limit */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Min order amount (₹)"
            type="number"
            placeholder="— No minimum"
            {...register('minOrderAmount', { min: { value: 0, message: 'Must be ≥ 0' } })}
          />
          <Input
            label="Usage limit"
            type="number"
            placeholder="— Unlimited"
            {...register('usageLimit', { min: { value: 1, message: 'Min 1' } })}
          />
        </div>

        {/* Expiry */}
        <div className="flex flex-col gap-1">
          <label className="label">Expiry date & time</label>
          <input
            type="datetime-local"
            className="input-clay"
            {...register('expiresAt')}
          />
          <p className="text-xs text-taupe">Leave blank for no expiry.</p>
        </div>

        {/* Active */}
        <div className="flex items-center gap-2.5">
          <input type="checkbox" className="w-4 h-4 accent-terracotta"
            {...register('isActive')} />
          <span className="text-sm font-sans font-medium text-charcoal dark:text-dark-text">
            Active (can be applied at checkout)
          </span>
        </div>

        {serverError && (
          <p className="text-sm text-red-500 text-center">{serverError}</p>
        )}

        <div className="flex gap-3 pt-2">
          <Button type="submit" loading={isSubmitting} className="min-w-[140px]">
            {isEdit ? 'Save Changes' : 'Create Coupon'}
          </Button>
          <Link to="/admin/coupons">
            <Button type="button" variant="secondary">Cancel</Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
