import React from 'react'
import { Link } from 'react-router-dom'
import { Heart, Sparkles } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { usePrompt } from '../context/PromptContext'

const PromptCard = ({ prompt }) => {
  const { isAuthenticated } = useAuth()
  const { likePrompt } = usePrompt()

  const handleLike = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) return
    try {
      await likePrompt(prompt._id)
    } catch (error) {
      console.error('Failed to like prompt:', error)
    }
  }

  return (
    <Link to={`/prompt/${prompt._id}`} className="block group">
      <div className="card overflow-hidden animate-fade-in">
        {/* Image Container */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
          {prompt.outputImage ? (
            <>
              <img
                src={prompt.outputImage}
                alt={prompt.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center">
                <Sparkles className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{prompt.aiType || prompt.category}</span>
              </div>
            </div>
          )}
          
          {/* AI Type Badge */}
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm text-gray-700 dark:text-gray-300 shadow-sm">
              {prompt.aiType || prompt.category}
            </span>
          </div>

          {/* Price Badge */}
          <div className="absolute top-3 right-3">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold shadow-sm ${
              prompt.isPaid 
                ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white' 
                : 'bg-gradient-to-r from-green-400 to-emerald-500 text-white'
            }`}>
              {prompt.isPaid ? `$${prompt.price}` : 'Free'}
            </span>
          </div>
        </div>
        
        {/* Content */}
        <div className="card-content">
          {/* Top Row: User Info (Left) and Like Button (Right) */}
          <div className="flex items-center justify-between mb-3">
            {/* Creator - Left Side */}
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-white">
                  {prompt.creator?.username?.charAt(0).toUpperCase()}
                </span>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                {prompt.creator?.username}
              </span>
            </div>

            {/* Likes - Right Side */}
            <div className="flex items-center space-x-1">
              {isAuthenticated && (
                <button
                  onClick={handleLike}
                  className={`p-1.5 rounded-full transition-all duration-200 ${
                    prompt.isLiked 
                      ? 'text-red-500 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30' 
                      : 'text-gray-400 dark:text-gray-500 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${prompt.isLiked ? 'fill-current' : ''}`} />
                </button>
              )}
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">{prompt.likes?.length || 0}</span>
            </div>
          </div>

          {/* Title */}
          <h3 className="font-semibold text-gray-900 dark:text-white text-base line-clamp-2 leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
            {prompt.title}
          </h3>
        </div>
      </div>
    </Link>
  )
}

export default PromptCard