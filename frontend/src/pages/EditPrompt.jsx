import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { usePrompt } from '../context/PromptContext'
import PromptForm from '../components/PromptForm'
import { ArrowLeft, Loader2 } from 'lucide-react'

const EditPrompt = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { prompts, fetchPrompts } = usePrompt()
  const [prompt, setPrompt] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadPrompt = async () => {
      try {
        // First try to find the prompt in the current prompts list
        const existingPrompt = prompts.find(p => p._id === id)
        if (existingPrompt) {
          setPrompt(existingPrompt)
          setLoading(false)
        } else {
          // If not found, fetch all prompts to find it
          await fetchPrompts()
        }
      } catch (error) {
        console.error('Failed to load prompt:', error)
        setLoading(false)
      }
    }

    if (id) {
      loadPrompt()
    }
  }, [id, prompts, fetchPrompts])

  // Update prompt when prompts list changes (after fetchPrompts)
  useEffect(() => {
    if (prompts.length > 0 && !prompt) {
      const foundPrompt = prompts.find(p => p._id === id)
      if (foundPrompt) {
        setPrompt(foundPrompt)
        setLoading(false)
      }
    }
  }, [prompts, id, prompt])

  const handleSuccess = () => {
    navigate('/dashboard')
  }

  const handleCancel = () => {
    navigate('/dashboard')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading prompt...</p>
        </div>
      </div>
    )
  }

  if (!prompt) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Prompt Not Found</h1>
          <p className="text-gray-600 mb-6">The prompt you're looking for doesn't exist or you don't have permission to edit it.</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn-primary flex items-center space-x-2 mx-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Edit Prompt</h1>
              <p className="text-sm text-gray-600">Update your prompt details</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form */}
      <PromptForm prompt={prompt} onSuccess={handleSuccess} onCancel={handleCancel} />
    </div>
  )
}

export default EditPrompt
