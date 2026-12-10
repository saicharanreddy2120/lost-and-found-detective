import { useState } from 'react'
import { COLOR_OPTIONS, ITEM_CATEGORIES } from '../data/seedItems'
import { PlusCircleIcon, SparkleIcon, UploadIcon } from './Icons'

function todayISO() {
  return new Date().toISOString().split('T')[0]
}

function resizeImageToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const maxSide = 640
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.78))
      }
      img.onerror = reject
      img.src = reader.result
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

export default function ReportForm({ mode, onSubmit, onCancel }) {
  const isLost = mode === 'lost'

  const [formData, setFormData] = useState({
    title: '',
    category: ITEM_CATEGORIES[0],
    description: '',
    location: '',
    date: todayISO(),
    color: 'Black',
    brand: '',
    tagsText: '',
    contactName: '',
    contactInfo: '',
    imageUrl: '',
  })

  const [error, setError] = useState('')
  const [imageStatus, setImageStatus] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (error) setError('')
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setImageStatus('Please choose an image file (PNG, JPG, WebP).')
      return
    }
    try {
      setImageStatus('Optimizing image for LocalStorage...')
      const compressed = await resizeImageToDataUrl(file)
      setFormData((prev) => ({ ...prev, imageUrl: compressed }))
      setImageStatus(`Attached: ${file.name}`)
    } catch {
      setImageStatus('Could not load this image.')
    }
  }

  function handleSubmit(event) {
    event.preventDefault()

    if (!formData.title.trim() || !formData.description.trim() || !formData.location.trim()) {
      setError('Please fill in the item title, description, and location.')
      return
    }
    if (!formData.contactName.trim() || !formData.contactInfo.trim()) {
      setError('Please add your name and contact email or phone number.')
      return
    }

    const tags = formData.tagsText
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)

    onSubmit({
      type: mode,
      title: formData.title.trim(),
      category: formData.category,
      description: formData.description.trim(),
      location: formData.location.trim(),
      date: formData.date || todayISO(),
      color: formData.color,
      brand: formData.brand.trim(),
      tags,
      contactName: formData.contactName.trim(),
      contactInfo: formData.contactInfo.trim(),
      imageUrl: formData.imageUrl,
    })
  }

  return (
    <div className="form-page">
      <div className={`form-hero ${isLost ? 'lost' : 'found'}`}>
        <span className={`type-badge ${isLost ? 'badge-lost' : 'badge-found'}`}>
          {isLost ? 'Lost Item Report' : 'Found Item Report'}
        </span>
        <h1>{isLost ? 'Report a Lost Item' : 'Report a Found Item'}</h1>
        <p>
          {isLost
            ? 'Share specific details like brand, color, stickers, or landmarks. Our Detective AI will immediately scan all found reports for leads.'
            : 'Thank you for helping return a lost item! Describe where you found it and any distinguishing features so the rightful owner can be matched.'}
        </p>
      </div>

      <form className="report-form-card" onSubmit={handleSubmit}>
        {error && <div className="form-alert error">{error}</div>}

        <div className="form-grid">
          <div className="form-field span-2">
            <label htmlFor="title">
              Item Name / Short Title <span className="req">*</span>
            </label>
            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder={
                isLost
                  ? 'e.g., Black Sony WH-1000XM5 Headphones'
                  : 'e.g., Silver Apple MacBook in Navy Sleeve'
              }
            />
          </div>

          <div className="form-field">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
            >
              {ITEM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="color">Primary Color</label>
            <select
              id="color"
              name="color"
              value={formData.color}
              onChange={handleChange}
            >
              {COLOR_OPTIONS.map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="brand">Brand / Model (Optional)</label>
            <input
              id="brand"
              name="brand"
              type="text"
              value={formData.brand}
              onChange={handleChange}
              placeholder="e.g., Apple, Fossil, Nike, Sony"
            />
          </div>

          <div className="form-field">
            <label htmlFor="date">Date {isLost ? 'Lost' : 'Found'}</label>
            <input
              id="date"
              name="date"
              type="date"
              max={todayISO()}
              value={formData.date}
              onChange={handleChange}
            />
          </div>

          <div className="form-field span-2">
            <label htmlFor="location">
              {isLost ? 'Last Seen Location' : 'Location Found'}{' '}
              <span className="req">*</span>
            </label>
            <input
              id="location"
              name="location"
              type="text"
              value={formData.location}
              onChange={handleChange}
              placeholder="e.g., Central Library 2nd Floor, Downtown Metro Platform 2"
            />
          </div>

          <div className="form-field span-2">
            <label htmlFor="description">
              Detailed Clues &amp; Description <span className="req">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              value={formData.description}
              onChange={handleChange}
              placeholder="Mention stickers, scratches, case type, contents, engravings, or unique markings..."
            />
          </div>

          <div className="form-field span-2">
            <label htmlFor="tagsText">
              Extra Keywords / Tags (comma-separated, optional)
            </label>
            <input
              id="tagsText"
              name="tagsText"
              type="text"
              value={formData.tagsText}
              onChange={handleChange}
              placeholder="e.g., leather, transit card, nasa sticker, zip case"
            />
          </div>

          <div className="form-field">
            <label htmlFor="contactName">
              Your Name <span className="req">*</span>
            </label>
            <input
              id="contactName"
              name="contactName"
              type="text"
              value={formData.contactName}
              onChange={handleChange}
              placeholder="e.g., Alex Morgan"
            />
          </div>

          <div className="form-field">
            <label htmlFor="contactInfo">
              Email or Phone <span className="req">*</span>
            </label>
            <input
              id="contactInfo"
              name="contactInfo"
              type="text"
              value={formData.contactInfo}
              onChange={handleChange}
              placeholder="e.g., alex@example.com or +1 555-0192"
            />
          </div>

          <div className="form-field span-2">
            <label htmlFor="photoUpload">Item Photo (Optional)</label>
            <div className="upload-box">
              <label htmlFor="photoUpload" className="upload-trigger">
                <UploadIcon className="icon-sm" />
                <span>Choose Photo</span>
              </label>
              <input
                id="photoUpload"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
              <span className="upload-hint">
                {imageStatus || 'Saved locally in your browser (auto-compressed)'}
              </span>
              {formData.imageUrl && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, imageUrl: '' }))
                    setImageStatus('')
                  }}
                >
                  Remove
                </button>
              )}
            </div>
            {formData.imageUrl && (
              <div className="preview-wrap">
                <img src={formData.imageUrl} alt="Preview" className="preview-img" />
              </div>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-outline" onClick={onCancel}>
            Cancel
          </button>
          <button
            type="submit"
            className={`btn ${isLost ? 'btn-lost' : 'btn-found'}`}
          >
            <PlusCircleIcon className="icon-sm" />
            <span>Submit &amp; Run AI Detective Scan</span>
            <SparkleIcon className="icon-xs" />
          </button>
        </div>
      </form>
    </div>
  )
}
