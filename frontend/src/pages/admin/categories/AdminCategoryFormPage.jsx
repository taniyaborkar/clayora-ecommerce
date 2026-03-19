import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Upload, X, ArrowLeft } from 'lucide-react'
import { categoryService } from '@/services/categoryService'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function AdminCategoryFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [imagePreview, setImagePreview] = useState(null)
  const [serverError, setServerError]   = useState('')

  const {
    register, handleSubmit, reset, setValue,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { isActive: true, sortOrder: 0 } })

  // Pre-fill for edit mode
  useEffect(() => {
    if (!isEdit) return
    categoryService.getAdminById(id)
      .then((c) => {
        reset({
          name:        c.name,
          description: c.description || '',
          isActive:    c.isActive,
          sortOrder:   c.sortOrder,
        })
        if (c.imageUrl) setImagePreview(c.imageUrl)
      })
      .catch(() => navigate('/admin/categories'))
  }, [id, isEdit, reset, navigate])

  const onSubmit = async (data) => {
    setServerError('')
    const formData = new FormData()
    formData.append('data', new Blob([JSON.stringify({
      name:        data.name,
      description: data.description || null,
      isActive:    data.isActive,
      sortOrder:   Number(data.sortOrder) || 0,
    })], { type: 'application/json' }))

    if (data.image?.[0]) formData.append('image', data.image[0])

    try {
      if (isEdit) {
        await categoryService.update(id, formData)
      } else {
        await categoryService.create(formData)
      }
      navigate('/admin/categories')
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to save category. Please try again.')
    }
  }

  return (
    <div className="max-w-lg">
      {/* Back link */}
      <Link to="/admin/categories"
        className="inline-flex items-center gap-1.5 text-sm text-warmgray
                   hover:text-terracotta transition-colors mb-8">
        <ArrowLeft size={15} /> Back to Categories
      </Link>

      <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text mb-8">
        {isEdit ? 'Edit Category' : 'New Category'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>

        {/* Name */}
        <Input
          label="Category name *"
          placeholder="e.g. Textures & Patterns"
          error={errors.name?.message}
          {...register('name', {
            required: 'Name is required',
            maxLength: { value: 100, message: 'Name must be under 100 characters' },
          })}
        />

        {/* Description */}
        <div className="flex flex-col gap-1">
          <label className="label">Description</label>
          <textarea
            rows={3}
            className="input-clay resize-none"
            placeholder="Short description shown on the storefront category page"
            {...register('description', {
              maxLength: { value: 255, message: 'Description too long (max 255 characters)' },
            })}
          />
          {errors.description && (
            <p className="text-xs text-red-500">{errors.description.message}</p>
          )}
        </div>

        {/* Sort order + Active row */}
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Sort order"
            type="number"
            placeholder="0"
            {...register('sortOrder', { min: { value: 0, message: 'Must be ≥ 0' } })}
          />
          <div className="flex items-end pb-3">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 accent-terracotta"
                {...register('isActive')} />
              <span className="text-sm font-sans font-medium text-charcoal dark:text-dark-text">
                Active (visible in shop)
              </span>
            </label>
          </div>
        </div>

        {/* Category image */}
        <div className="flex flex-col gap-1">
          <label className="label">Category image</label>
          <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-card
                            border-2 border-dashed border-clay dark:border-dark-border cursor-pointer
                            hover:border-terracotta transition-colors bg-sand dark:bg-dark-card">
            {imagePreview ? (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Category image preview"
                  className="w-24 h-24 object-cover rounded-input"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    setImagePreview(null)
                    setValue('image', null)
                  }}
                  className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-charcoal text-cream
                             flex items-center justify-center"
                >
                  <X size={11} />
                </button>
              </div>
            ) : (
              <>
                <Upload size={22} className="text-taupe" />
                <span className="text-sm text-warmgray">Click to upload image</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              {...register('image')}
              onChange={(e) => {
                register('image').onChange(e)
                const file = e.target.files?.[0]
                if (file) setImagePreview(URL.createObjectURL(file))
              }}
            />
          </label>
        </div>

        {serverError && (
          <p className="text-sm text-red-500 text-center">{serverError}</p>
        )}

        <div className="flex gap-3 pt-2">
          <Button type="submit" loading={isSubmitting} className="min-w-[140px]">
            {isEdit ? 'Save Changes' : 'Create Category'}
          </Button>
          <Link to="/admin/categories">
            <Button type="button" variant="secondary">Cancel</Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
