import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { usePrompt } from '../context/PromptContext'
import { promptAPI, purchaseAPI, commentAPI } from '../utils/api'
import CommentSection from '../components/CommentSection'
import PaymentModal from '../components/PaymentModal'
import { 
  Heart, 
  Bookmark, 
  Share2, 
  ShoppingBag, 
  User, 
  ChevronLeft,
  Copy,
  Check
} from 'lucide-react'
import toast from 'react-hot-toast'

const PromptDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const { likePrompt, savePrompt } = usePrompt()
  
  const [prompt, setPrompt] = useState(null)
  const [loading, setLoading] = useState(true)
  const [hasPurchased, setHasPurchased] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    fetchPrompt()
    
    // Handle payment success/cancel from URL params
    const urlParams = new URLSearchParams(window.location.search)
    const paymentStatus = urlParams.get('payment')
    const purchased = urlParams.get('purchased')
    
    if (paymentStatus === 'success' || purchased === 'true') {
      // Refresh purchase status after successful payment
      setTimeout(() => {
        fetchPrompt()
      }, 1000)
      
      if (paymentStatus === 'success') {
        toast.success('Payment successful! You now have access to this prompt.')
      }
      
      // Remove payment params from URL
      window.history.replaceState({}, document.title, window.location.pathname)
    } else if (paymentStatus === 'cancelled') {
      toast.error('Payment was cancelled.')
      // Remove payment param from URL
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [id])

  const fetchPrompt = async () => {
    try {
      setLoading(true)
      const response = await promptAPI.getPrompt(id)
      setPrompt(response.data)
      setHasPurchased(response.data.hasPurchased || false)
    } catch (error) {
      console.error('Failed to fetch prompt:', error)
      toast.error('Failed to load prompt')
      navigate('/explore')
    } finally {
      setLoading(false)
    }
  }

  const handleLike = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    try {
      await likePrompt(id)
      setPrompt(prev => ({
        ...prev,
        likes: prev.isLiked 
          ? prev.likes.filter(like => like !== user._id)
          : [...prev.likes, user._id],
        isLiked: !prev.isLiked
      }))
    } catch (error) {
      console.error('Failed to like prompt:', error)
    }
  }

  const handleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    try {
      await savePrompt(id)
      setPrompt(prev => ({
        ...prev,
        isSaved: !prev.isSaved
      }))
    } catch (error) {
      console.error('Failed to save prompt:', error)
    }
  }

  const handleCopyPrompt = () => {
    if (!hasPurchased && prompt.isPaid) {
      toast.error('Purchase this prompt to copy the content')
      return
    }
    
    navigator.clipboard.writeText(prompt.promptText)
    setCopied(true)
    toast.success('Prompt copied to clipboard!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePurchaseSuccess = () => {
    setHasPurchased(true)
    setShowPaymentModal(false)
    // Refresh prompt data to get updated purchase status
    fetchPrompt()
    toast.success('Purchase successful! You now have access to this prompt.')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="bg-gray-200 h-8 w-1/4 rounded mb-4"></div>
            <div className="bg-gray-200 h-96 rounded-lg mb-6"></div>
            <div className="space-y-3">
              <div className="bg-gray-200 h-4 rounded"></div>
              <div className="bg-gray-200 h-4 rounded w-5/6"></div>
              <div className="bg-gray-200 h-4 rounded w-4/6"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!prompt) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Prompt not found</h1>
          <Link to="/explore" className="btn-primary">
            Browse Prompts
          </Link>
        </div>
      </div>
    )
  }

  const canViewPrompt = !prompt.isPaid || hasPurchased || prompt.creator._id === user?._id

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Prompt Image */}
          {prompt.outputImage && (
            <img
              src={prompt.outputImage}
              alt={prompt.title}
              className="w-full h-96 object-cover"
            />
          )}

          <div className="p-6">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between mb-6">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    prompt.isPaid 
                      ? 'bg-yellow-100 text-yellow-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {prompt.isPaid ? `$${prompt.price}` : 'Free'}
                  </span>
                  <span className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm font-medium capitalize">
                    {prompt.category}
                  </span>
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {prompt.title}
                </h1>
                <p className="text-gray-600 text-lg">
                  {prompt.description}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-2 mt-4 lg:mt-0">
                <button
                  onClick={handleLike}
                  className={`flex items-center space-x-1 px-4 py-2 rounded-lg border ${
                    prompt.isLiked 
                      ? 'bg-red-50 border-red-200 text-red-600' 
                      : 'border-gray-300 text-gray-700 hover:border-gray-400'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${prompt.isLiked ? 'fill-current' : ''}`} />
                  <span>{prompt.likes?.length || 0}</span>
                </button>

                <button
                  onClick={handleSave}
                  className={`p-2 rounded-lg border ${
                    prompt.isSaved 
                      ? 'bg-primary-50 border-primary-200 text-primary-600' 
                      : 'border-gray-300 text-gray-700 hover:border-gray-400'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${prompt.isSaved ? 'fill-current' : ''}`} />
                </button>

                <button className="p-2 rounded-lg border border-gray-300 text-gray-700 hover:border-gray-400">
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Tags */}
            {prompt.tags && prompt.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {prompt.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Creator Info */}
            <div className="flex items-center space-x-3 mb-6 p-4 bg-gray-50 rounded-lg">
              {prompt.creator?.avatar ? (
                <img
                  src={prompt.creator.avatar}
                  alt={prompt.creator.username}
                  className="w-10 h-10 rounded-full"
                />
              ) : (
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-primary-600" />
                </div>
              )}
              <div>
                <p className="font-medium text-gray-900">{prompt.creator?.username}</p>
                {prompt.creator?.bio && (
                  <p className="text-sm text-gray-600">{prompt.creator.bio}</p>
                )}
              </div>
            </div>

            {/* Prompt Content */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Prompt Content</h2>
                {canViewPrompt && (
                  <button
                    onClick={handleCopyPrompt}
                    className="flex items-center space-x-2 px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                )}
              </div>

              <div className="bg-gray-900 rounded-lg p-4">
                {canViewPrompt ? (
                  <pre className="text-gray-100 whitespace-pre-wrap font-mono text-sm">
                    {prompt.promptText}
                  </pre>
                ) : (
                  <div className="text-center py-8">
                    <ShoppingBag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-200 mb-2">
                      Purchase to View Prompt
                    </h3>
                    <p className="text-gray-400 mb-4">
                      This is a premium prompt. Purchase it to get full access to the content.
                    </p>
                    {isAuthenticated ? (
                      hasPurchased ? (
                        <button
                          disabled
                          className="px-6 py-3 bg-green-100 text-green-800 rounded-lg font-medium cursor-not-allowed"
                        >
                          ✓ Purchased
                        </button>
                      ) : (
                        <button
                          onClick={() => setShowPaymentModal(true)}
                          className="btn-primary"
                        >
                          Purchase for ${prompt.price}
                        </button>
                      )
                    ) : (
                      <Link to="/login" className="btn-primary">
                        Login to Purchase
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Comments Section */}
            <CommentSection promptId={id} />
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <PaymentModal
          prompt={prompt}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePurchaseSuccess}
        />
      )}
    </div>
  )
}

export default PromptDetail