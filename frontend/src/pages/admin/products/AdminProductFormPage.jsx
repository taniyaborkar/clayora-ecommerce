import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Upload, X, ArrowLeft } from 'lucide-react'
import { productService } from '@/services/productService'
import { categoryService } from '@/services/categoryService'
import Input from '@/components/ui/Input'
import Button from '@/components/ui/Button'

export default function AdminProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [thumbnailPreview, setThumbnailPreview] = useState(null)
  const [thumbnailFile, setThumbnailFile] = useState(null)
  const [serverError, setServerError] = useState('')

  const {
    register, handleSubmit, reset, setValue,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { status: 'DRAFT', isFeatured: false } })

  // Stable reference – avoids re-creating the registration on every onChange call
  const thumbnailReg = register('thumbnail')

  // Load categories
  useEffect(() => {
    categoryService.getAll().then(setCategories).catch(() => {})
  }, [])

  // Load existing product for editing
  useEffect(() => {
    if (!isEdit) return
    productService.getAdminById(id).then((p) => {
      reset({
        name:             p.name,
        categoryId:       p.category.id,
        shortDescription: p.shortDescription || '',
        description:      p.description || '',
        price:            p.price,
        comparePrice:     p.comparePrice || '',
        status:           p.status,
        isFeatured:       p.isFeatured,
        downloadLimit:    p.downloadLimit,
      })
      if (p.thumbnailUrl) setThumbnailPreview(p.thumbnailUrl)
    }).catch(() => navigate('/admin/products'))
  }, [id, isEdit, reset, navigate])

  const onSubmit = async (data) => {
    setServerError('')
    const formData = new FormData()

    // Attach JSON-serialised product data as a Blob part
    const productData = {
      name:             data.name,
      categoryId:       Number(data.categoryId),
      shortDescription: data.shortDescription || null,
      description:      data.description || null,
      price:            Number(data.price),
      comparePrice:     data.comparePrice ? Number(data.comparePrice) : null,
      status:           data.status,
      isFeatured:       data.isFeatured,
      downloadLimit:    Number(data.downloadLimit),
    }
    console.log('📦 Product data:', productData)
    formData.append('data', new Blob([JSON.stringify(productData)], { type: 'application/json' }))

    if (thumbnailFile) {
      console.log('🖼️ Thumbnail:', thumbnailFile.name, (thumbnailFile.size / 1024 / 1024).toFixed(2) + 'MB')
      formData.append('thumbnail', thumbnailFile)
    }
    if (data.digitalFile?.[0]) {
      const df = data.digitalFile[0]
      console.log('📁 Digital file:', df.name, (df.size / 1024 / 1024).toFixed(2) + 'MB')
      formData.append('digitalFile', df)
    }
    if (data.images) {
      const imgs = Array.from(data.images)
      console.log('🎨 Gallery images:', imgs.length, 'files')
      imgs.forEach((f, i) => {
        console.log(`  - Image ${i + 1}:`, f.name, (f.size / 1024 / 1024).toFixed(2) + 'MB')
        formData.append('images', f)
      })
    }

    console.log('🚀 Sending FormData to backend...')

    try {
      if (isEdit) {
        await productService.update(id, formData)
      } else {
        await productService.create(formData)
      }
      navigate('/admin/products')
    } catch (err) {
      console.error('❌ Product save error:', err)
      console.error('Response data:', err.response?.data)
      const errorMsg = err.response?.data?.message
        || err.response?.data?.error
        || err.message
        || 'An unexpected error occurred. Please try again.'
      setServerError(errorMsg)
    }
  }

  return (
    <div className="max-w-2xl">
      {/* Back link */}
      <Link to="/admin/products"
        className="inline-flex items-center gap-1.5 text-sm text-warmgray
                   hover:text-terracotta transition-colors mb-8">
        <ArrowLeft size={15} /> Back to Products
      </Link>

      <h1 className="font-serif text-2xl text-charcoal dark:text-dark-text mb-8">
        {isEdit ? 'Edit Product' : 'New Product'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>

        {/* Name */}
        <Input label="Product name *" placeholder="e.g. Raw Clay Texture Bundle"
          error={errors.name?.message}
          {...register('name', { required: 'Name is required' })}
        />

        {/* Category */}
        <div className="flex flex-col gap-1">
          <label className="label">Category *</label>
          <select className="input-clay" {...register('categoryId', { required: 'Category is required' })}>
            <option value="">Select a category…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          {errors.categoryId && <p className="text-xs text-red-500">{errors.categoryId.message}</p>}
        </div>

        {/* Short description */}
        <div className="flex flex-col gap-1">
          <label className="label">Short description</label>
          <textarea rows={2} className="input-clay resize-none"
            placeholder="One-line product summary (shown in listing cards)"
            {...register('shortDescription', { maxLength: 500 })} />
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1">
          <label className="label">Full description</label>
          <textarea rows={6} className="input-clay resize-y"
            placeholder="Detailed product description, file specs, usage notes…"
            {...register('description')} />
        </div>

        {/* Price row */}
        <div className="grid grid-cols-2 gap-4">
          <Input label="Price (₹) *" type="number" placeholder="999"
            error={errors.price?.message}
            {...register('price', {
              required: 'Price is required',
              min: { value: 0.01, message: 'Must be > 0' },
            })}
          />
          <Input label="Compare price (₹)" type="number" placeholder="1499"
            {...register('comparePrice', { min: { value: 0, message: 'Must be ≥ 0' } })}
          />
        </div>

        {/* Status & Featured */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label className="label">Status</label>
            <select className="input-clay" {...register('status')}>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>
          <div className="flex items-end pb-3">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 accent-terracotta"
                {...register('isFeatured')} />
              <span className="text-sm font-sans font-medium text-charcoal dark:text-dark-text">
                Featured product
              </span>
            </label>
          </div>
        </div>

        {/* Download limit */}
        <Input label="Download limit" type="number" placeholder="Enter number of downloads"
          {...register('downloadLimit', {
            required: { value: true, message: 'Download limit is required' },
            min: { value: 1, message: 'Download limit must be at least 1' }
          })}
        />

        {/* Thumbnail */}
        <div className="flex flex-col gap-1">
          <label className="label">Thumbnail image</label>
          <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-card
                            border-2 border-dashed border-clay dark:border-dark-border cursor-pointer
                            hover:border-terracotta transition-colors bg-sand dark:bg-dark-card">
            {thumbnailPreview ? (
              <div className="relative">
                <img src={thumbnailPreview} alt="Thumbnail preview"
                  className="w-24 h-24 object-cover rounded-input" />
                <button type="button"
                  onClick={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    if (thumbnailPreview?.startsWith('blob:')) {
                      URL.revokeObjectURL(thumbnailPreview)
                    }
                    setThumbnailPreview(null)
                    setThumbnailFile(null)
                  }}
                  className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-charcoal text-cream
                             flex items-center justify-center">
                  <X size={11} />
                </button>
              </div>
            ) : (
              <>
                <Upload size={22} className="text-taupe" />
                <span className="text-sm text-warmgray">Click to upload thumbnail</span>
              </>
            )}
            <input type="file" accept="image/*" className="hidden"
              {...thumbnailReg}
              onChange={(e) => {
                thumbnailReg.onChange(e)
                const file = e.target.files?.[0]
                if (file) {
                  // Revoke previous blob URL to prevent memory leak
                  if (thumbnailPreview?.startsWith('blob:')) {
                    URL.revokeObjectURL(thumbnailPreview)
                  }
                  const previewUrl = URL.createObjectURL(file)
                  setThumbnailPreview(previewUrl)
                  setThumbnailFile(file)
                }
              }}
            />
          </label>
        </div>

        {/* Gallery images */}
        <div className="flex flex-col gap-1">
          <label className="label">Gallery images (multiple)</label>
          <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-card
                            border-2 border-dashed border-clay dark:border-dark-border cursor-pointer
                            hover:border-terracotta transition-colors bg-sand dark:bg-dark-card">
            <Upload size={18} className="text-taupe" />
            <span className="text-sm text-warmgray">Upload gallery images</span>
            <input type="file" accept="image/*" multiple className="hidden"
              {...register('images')} />
          </label>
        </div>

        {/* Digital file */}
        <div className="flex flex-col gap-1">
          <label className="label">Digital file (download)</label>
          <label className="flex flex-col items-center justify-center gap-2 p-5 rounded-card
                            border-2 border-dashed border-clay dark:border-dark-border cursor-pointer
                            hover:border-terracotta transition-colors bg-sand dark:bg-dark-card">
            <Upload size={18} className="text-taupe" />
            <span className="text-sm text-warmgray">Upload the product file (.zip, .pdf, etc.)</span>
            <input type="file" className="hidden" {...register('digitalFile')} />
          </label>
        </div>

        {serverError && (
          <p className="text-sm text-red-500 text-center">{serverError}</p>
        )}

        <div className="flex gap-3 pt-2">
          <Button type="submit" loading={isSubmitting} className="min-w-[140px]">
            {isEdit ? 'Save Changes' : 'Create Product'}
          </Button>
          <Link to="/admin/products">
            <Button type="button" variant="secondary">Cancel</Button>
          </Link>
        </div>
      </form>
    </div>
  )
}
