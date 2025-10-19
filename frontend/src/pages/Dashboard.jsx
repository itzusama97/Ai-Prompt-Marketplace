import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { usePrompt } from '../context/PromptContext'
import { purchaseAPI } from '../utils/api'
import { 
  User, 
  Plus, 
  Heart, 
  ShoppingBag, 
  Bookmark, 
  Edit3,
  Trash2,
  Eye,
  TrendingUp,
  DollarSign,
  Users
} from 'lucide-react'

const PurchasedPrompts = ({ user }) => {
  const [purchasedPrompts, setPurchasedPrompts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchPurchasedPrompts = async () => {
      if (!user) return
      try {
        const response = await purchaseAPI.getUserPurchases(user._id)
        setPurchasedPrompts(response.data || [])
      } catch (error) {
        console.error('Failed to fetch purchased prompts:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchPurchasedPrompts()
  }, [user])

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
        <p className="text-gray-500 mt-2">Loading purchased prompts...</p>
      </div>
    )
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Purchased Prompts</h3>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {purchasedPrompts.length} prompts
        </span>
      </div>

      {purchasedPrompts.length > 0 ? (
        <div className="grid gap-4">
          {purchasedPrompts.map((purchase) => {
            const prompt = purchase.promptId
            return (
              <div
                key={purchase._id}
                className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-sm transition-all duration-200 bg-white dark:bg-gray-800"
              >
                <div className="flex items-center space-x-4 flex-1">
                  {prompt.outputImage && (
                    <img
                      src={prompt.outputImage}
                      alt={prompt.title}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 dark:text-white">{prompt.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-1">
                      {prompt.description}
                    </p>
                    <div className="flex items-center space-x-4 mt-1">
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                        Purchased for ${purchase.amount}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                        {prompt.category}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(purchase.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Link
                    to={`/prompt/${prompt._id}`}
                    className="p-2 text-gray-400 dark:text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                    title="View prompt"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <ShoppingBag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">No purchased prompts yet</p>
          <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
            Explore prompts and make your first purchase
          </p>
          <Link to="/explore" className="btn-primary mt-4">
            Browse Prompts
          </Link>
        </div>
      )}
    </div>
  )
}

const Dashboard = () => {
  const { user } = useAuth()
  const { prompts, savedPrompts, fetchPrompts, fetchSavedPrompts, deletePrompt } = usePrompt()
  const [activeTab, setActiveTab] = useState('created')
  const [userPrompts, setUserPrompts] = useState([])

  useEffect(() => {
    fetchPrompts()
    if (user) {
      fetchSavedPrompts()
    }
  }, [fetchPrompts, fetchSavedPrompts, user])

  useEffect(() => {
    if (prompts.length > 0 && user) {
      const filteredPrompts = prompts.filter(prompt => 
        prompt.creator?._id === user._id
      )
      setUserPrompts(filteredPrompts)
    }
  }, [prompts, user])

  const handleDeletePrompt = async (promptId) => {
    if (window.confirm('Are you sure you want to delete this prompt?')) {
      try {
        await deletePrompt(promptId)
      } catch (error) {
        console.error('Failed to delete prompt:', error)
      }
    }
  }

  const stats = [
    {
      label: 'Total Prompts',
      value: userPrompts.length,
      icon: <Edit3 className="w-6 h-6" />,
      color: 'bg-blue-500'
    },
    {
      label: 'Total Likes',
      value: userPrompts.reduce((acc, prompt) => acc + (prompt.likes?.length || 0), 0),
      icon: <Heart className="w-6 h-6" />,
      color: 'bg-red-500'
    },
    {
      label: 'Total Sales',
      value: userPrompts.reduce((acc, prompt) => acc + (prompt.purchaseCount || 0), 0),
      icon: <ShoppingBag className="w-6 h-6" />,
      color: 'bg-green-500'
    },
    {
      label: 'Total Earnings',
      value: `$${user?.totalEarnings || 0}`,
      icon: <DollarSign className="w-6 h-6" />,
      color: 'bg-yellow-500'
    }
  ]

  const tabs = [
    { id: 'created', label: 'My Prompts', icon: <Edit3 className="w-4 h-4" /> },
    { id: 'purchased', label: 'Purchased', icon: <ShoppingBag className="w-4 h-4" /> },
    { id: 'saved', label: 'Saved', icon: <Bookmark className="w-4 h-4" /> },
  ]

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">Manage your prompts and track your performance</p>
        </div>

        {/* User Profile Card */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8 transition-colors duration-300">
          <div className="flex items-center space-x-4">
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.username}
                className="w-16 h-16 rounded-full"
              />
            ) : (
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-primary-600" />
              </div>
            )}
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{user?.username}</h2>
              <p className="text-gray-600 dark:text-gray-300">{user?.email}</p>
              {user?.bio && (
                <p className="text-gray-600 dark:text-gray-300 mt-1 text-sm">{user.bio}</p>
              )}
            </div>
            <Link
              to="/create"
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create Prompt</span>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                </div>
                <div className={`${stat.color} text-white p-3 rounded-lg`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-300">
          {/* Tab Headers */}
          <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="flex -mb-px">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-6 border-b-2 font-medium text-sm transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'created' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">My Created Prompts</h3>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {userPrompts.length} prompts
                  </span>
                </div>

                {userPrompts.length > 0 ? (
                  <div className="grid gap-4">
                    {userPrompts.map((prompt) => (
                      <div
                        key={prompt._id}
                        className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-sm transition-all duration-200 bg-white dark:bg-gray-800"
                      >
                        <div className="flex items-center space-x-4 flex-1">
                          {prompt.outputImage && (
                            <img
                              src={prompt.outputImage}
                              alt={prompt.title}
                              className="w-16 h-16 object-cover rounded-lg"
                            />
                          )}
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 dark:text-white">{prompt.title}</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-1">
                              {prompt.description}
                            </p>
                            <div className="flex items-center space-x-4 mt-1">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                prompt.isPaid 
                                  ? 'bg-yellow-100 text-yellow-800' 
                                  : 'bg-green-100 text-green-800'
                              }`}>
                                {prompt.isPaid ? `$${prompt.price}` : 'Free'}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                                {prompt.category}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {prompt.likes?.length || 0} likes
                              </span>
                              {prompt.isPaid && (
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {prompt.purchaseCount || 0} sales
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Link
                            to={`/edit/${prompt._id}`}
                            className="p-2 text-gray-400 dark:text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                            title="Edit prompt"
                          >
                            <Edit3 className="w-4 h-4" />
                          </Link>
                          <Link
                            to={`/prompt/${prompt._id}`}
                            className="p-2 text-gray-400 dark:text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            title="View prompt"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleDeletePrompt(prompt._id)}
                            className="p-2 text-gray-400 dark:text-gray-500 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                            title="Delete prompt"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Edit3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400 mb-4">You haven't created any prompts yet</p>
                    <Link to="/create" className="btn-primary">
                      Create Your First Prompt
                    </Link>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'purchased' && (
              <PurchasedPrompts user={user} />
            )}

            {activeTab === 'saved' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Saved Prompts</h3>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {savedPrompts.length} prompts
                  </span>
                </div>

                {savedPrompts.length > 0 ? (
                  <div className="grid gap-4">
                    {savedPrompts.map((prompt) => (
                      <div
                        key={prompt._id}
                        className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-sm transition-all duration-200 bg-white dark:bg-gray-800"
                      >
                        <div className="flex items-center space-x-4 flex-1">
                          {prompt.outputImage && (
                            <img
                              src={prompt.outputImage}
                              alt={prompt.title}
                              className="w-16 h-16 object-cover rounded-lg"
                            />
                          )}
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 dark:text-white">{prompt.title}</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-1">
                              {prompt.description}
                            </p>
                            <div className="flex items-center space-x-4 mt-1">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                prompt.isPaid 
                                  ? 'bg-yellow-100 text-yellow-800' 
                                  : 'bg-green-100 text-green-800'
                              }`}>
                                {prompt.isPaid ? `$${prompt.price}` : 'Free'}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400 capitalize">
                                {prompt.category}
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {prompt.likes?.length || 0} likes
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400">
                                {prompt.views || 0} views
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Link
                            to={`/prompt/${prompt._id}`}
                            className="p-2 text-gray-400 dark:text-gray-500 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                          >
                            <Edit3 className="w-4 h-4" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Bookmark className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">No saved prompts yet</p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                      Save prompts you like to find them easily later
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard