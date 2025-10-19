import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { usePrompt } from '../context/PromptContext'
import { Upload, X, Plus } from 'lucide-react'
import submissionTracker from '../utils/submissionTracker'

const PromptForm = ({ prompt = null, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    title: prompt?.title || '',
    description: prompt?.description || '',
    promptText: prompt?.promptText || '',
    category: prompt?.category || 'ChatGPT',
    tags: prompt?.tags || [],
    price: prompt?.price || 0,
    outputImage: prompt?.outputImage || '',
    isPaid: prompt?.isPaid || false
  })
  const [tagInput, setTagInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionId, setSubmissionId] = useState(null)
  const { createPrompt, updatePrompt } = usePrompt()
  const navigate = useNavigate()

  const categories = [
    'ChatGPT',
    'Midjourney',
    'DALL-E',
    'Stable Diffusion',
    'Other'
  ]

  // Reset form state when prompt changes (for editing)
  useEffect(() => {
    if (prompt) {
      setFormData({
        title: prompt.title || '',
        description: prompt.description || '',
        promptText: prompt.promptText || '',
        category: prompt.category || 'ChatGPT',
        tags: prompt.tags || [],
        price: prompt.price || 0,
        outputImage: prompt.outputImage || '',
        isPaid: prompt.isPaid || false
      })
    }
  }, [prompt])

  // Cleanup on unmount to prevent any side effects
  useEffect(() => {
    return () => {
      setIsSubmitting(false)
      setLoading(false)
    }
  }, [])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }))
      setTagInput('')
    }
  }

  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }

  const handleTagInputKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Generate unique submission ID
    const currentSubmissionId = submissionTracker.generateSubmissionId()
    
    // Check if this submission is already in progress globally
    if (submissionTracker.isSubmitting(currentSubmissionId) || isSubmitting || loading) {
      console.log('Submission blocked - already in progress globally or locally')
      return
    }
    
    // Mark submission as started
    submissionTracker.startSubmission(currentSubmissionId)
    setSubmissionId(currentSubmissionId)
    setLoading(true)
    setIsSubmitting(true)
    
    console.log('Starting submission with ID:', currentSubmissionId)

    try {
      if (prompt) {
        // Update existing prompt
        const submitData = new FormData()
        
        // Add all form fields
        submitData.append('title', formData.title)
        submitData.append('description', formData.description)
        submitData.append('promptText', formData.promptText)
        submitData.append('category', formData.category)
        submitData.append('price', formData.price)
        
        // Handle tags
        if (formData.tags.length > 0) {
          submitData.append('tags', JSON.stringify(formData.tags))
        }
        
        // Handle image - if it's a data URL (from file upload), convert to file
        if (formData.outputImage) {
          if (formData.outputImage.startsWith('data:')) {
            // Convert data URL to file
            const response = await fetch(formData.outputImage)
            const blob = await response.blob()
            const file = new File([blob], 'image.jpg', { type: blob.type })
            submitData.append('image', file)
          } else {
            // It's already a URL, just append as is
            submitData.append('outputImage', formData.outputImage)
          }
        }
        
        await updatePrompt(prompt._id, submitData)
        console.log('Update completed for submission ID:', currentSubmissionId)
      } else {
        // Create new prompt
        const submitData = new FormData()
        
        // Add submission ID to prevent duplicates
        submitData.append('submissionId', currentSubmissionId)
        
        // Add all form fields
        submitData.append('title', formData.title)
        submitData.append('description', formData.description)
        submitData.append('promptText', formData.promptText)
        submitData.append('aiType', formData.category)
        submitData.append('category', formData.category)
        submitData.append('price', formData.price)
        
        // Handle tags
        if (formData.tags.length > 0) {
          submitData.append('tags', JSON.stringify(formData.tags))
        }
        
        // Handle image - if it's a data URL (from file upload), convert to file
        if (formData.outputImage) {
          if (formData.outputImage.startsWith('data:')) {
            // Convert data URL to file
            const response = await fetch(formData.outputImage)
            const blob = await response.blob()
            const file = new File([blob], 'image.jpg', { type: blob.type })
            submitData.append('image', file)
          } else {
            // It's already a URL, just append as is
            submitData.append('outputImage', formData.outputImage)
          }
        }
        
        await createPrompt(submitData)
        console.log('Create completed for submission ID:', currentSubmissionId)
      }
      
      if (onSuccess) {
        onSuccess()
      } else {
        navigate('/dashboard')
      }
    } catch (error) {
      console.error('Failed to save prompt:', error)
    } finally {
      setLoading(false)
      setIsSubmitting(false)
      setSubmissionId(null)
      submissionTracker.endSubmission(currentSubmissionId)
    }
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">
            {prompt ? 'Edit Prompt' : 'Create New Prompt'}
          </h1>
          <p className="text-gray-600 mt-1">
            {prompt ? 'Update your prompt details' : 'Share your AI prompt with the community'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
              Prompt Title *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Enter a descriptive title for your prompt"
            />
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={3}
              value={formData.description}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Describe what your prompt does and what it's useful for"
            />
          </div>

          {/* Prompt Text */}
          <div>
            <label htmlFor="promptText" className="block text-sm font-medium text-gray-700 mb-2">
              Prompt Text *
            </label>
            <textarea
              id="promptText"
              name="promptText"
              required
              rows={6}
              value={formData.promptText}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
              placeholder="Enter the actual prompt text that users will see after purchase"
            />
          </div>

          {/* Category */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
              Category *
            </label>
            <select
              id="category"
              name="category"
              required
              value={formData.category}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {formData.tags.map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-1 hover:text-primary-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex space-x-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={handleTagInputKeyPress}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="Add a tag and press Enter"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center space-x-1"
              >
                <Plus className="w-4 h-4" />
                <span>Add</span>
              </button>
            </div>
          </div>

          {/* Output Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Output Image
            </label>
            {formData.outputImage ? (
              <div className="relative">
                <img
                  src={formData.outputImage}
                  alt="Prompt output"
                  className="w-full max-w-md h-48 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, outputImage: '' }))}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Upload an image showing the output of your prompt</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0]
                    if (file) {
                      const reader = new FileReader()
                      reader.onloadend = () => {
                        setFormData(prev => ({ ...prev, outputImage: reader.result }))
                      }
                      reader.readAsDataURL(file)
                    }
                  }}
                  className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
            )}
          </div>

          {/* Pricing */}
          <div className="border-t pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Pricing</h3>
                <p className="text-sm text-gray-600">Set the price for your prompt</p>
              </div>
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  name="isPaid"
                  checked={formData.isPaid}
                  onChange={handleChange}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm font-medium text-gray-700">Paid Prompt</span>
              </label>
            </div>

            {formData.isPaid && (
              <div>
                <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                  Price (USD)
                </label>
                <div className="relative max-w-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-500">$</span>
                  </div>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    min="0"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={handleChange}
                    className="pl-7 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t">
            <button
              type="button"
              onClick={onCancel || (() => navigate('/dashboard'))}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || isSubmitting}
              className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading || isSubmitting ? 'Saving...' : prompt ? 'Update Prompt' : 'Create Prompt'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PromptForm