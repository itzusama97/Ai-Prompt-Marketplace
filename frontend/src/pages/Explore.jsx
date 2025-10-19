import React, { useState, useEffect } from 'react'
import { usePrompt } from '../context/PromptContext'
import PromptCard from '../components/PromptCard'
import { Search, Filter, Grid, List, SlidersHorizontal } from 'lucide-react'

const Explore = () => {
  const { prompts, fetchPrompts, filters, setFilters, loading, pagination } = usePrompt()
  const [viewMode, setViewMode] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)
  useEffect(() => {
    fetchPrompts(filters)
  }, [filters, fetchPrompts])

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'ChatGPT', label: 'ChatGPT' },
    { value: 'Midjourney', label: 'Midjourney' },
    { value: 'DALL-E', label: 'DALL-E' },
    { value: 'Stable Diffusion', label: 'Stable Diffusion' },
    { value: 'Other', label: 'Other' }
  ]

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'trending', label: 'Trending' },
    { value: 'popular', label: 'Most Popular' }
  ]

  const priceFilters = [
    { value: 'all', label: 'All Prices' },
    { value: 'free', label: 'Free Only' },
    { value: 'paid', label: 'Paid Only' }
  ]

  const handleSearch = (e) => {
    setFilters({ search: e.target.value, page: 1 })
  }

  const handleCategoryChange = (category) => {
    setFilters({ category, page: 1 })
  }

  const handleSortChange = (sort) => {
    setFilters({ sort, page: 1 })
  }

  const handlePriceFilter = (priceType) => {
    setFilters({ priceType, page: 1 })
  }

  const handleLoadMore = () => {
    setFilters({ ...filters, page: filters.page + 1 })
  }

  const clearFilters = () => {
    setFilters({
      search: '',
      category: 'all',
      sort: 'newest',
      priceType: 'all',
      page: 1
    })
  }

  // Check if there are more prompts to load
  const hasMorePrompts = pagination && pagination.currentPage < pagination.totalPages
  const isLastPage = pagination && pagination.currentPage >= pagination.totalPages

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Browse AI Prompts</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-2">
            Discover high-quality prompts for ChatGPT, Midjourney, DALL-E and more
          </p>
        </div>

        {/* Search and Controls */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-8 transition-colors duration-300">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            {/* Search Bar */}
            <div className="flex-1 max-w-2xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search prompts by title, tags, or description..."
                  value={filters.search}
                  onChange={handleSearch}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400 transition-colors duration-200"
                />
              </div>
            </div>

            {/* View Controls */}
            <div className="flex items-center space-x-4">
              {/* View Toggle */}
              <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1 transition-colors duration-200">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded transition-colors duration-200 ${
                    viewMode === 'grid' 
                      ? 'bg-white dark:bg-gray-600 shadow-sm text-gray-700 dark:text-white' 
                      : 'text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-white'
                  }`}
                >
                  <Grid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded transition-colors duration-200 ${
                    viewMode === 'list' 
                      ? 'bg-white dark:bg-gray-600 shadow-sm text-gray-700 dark:text-white' 
                      : 'text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-white'
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>

              {/* Filter Toggle */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors duration-200 ${
                  showFilters 
                    ? 'bg-primary-50 dark:bg-primary-900/20 border-primary-200 dark:border-primary-700 text-primary-700 dark:text-primary-300' 
                    : 'border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filters</span>
              </button>
            </div>
          </div>

          {/* Advanced Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Category
                  </label>
                  <select
                    value={filters.category}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200"
                  >
                    {categories.map(category => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Sort Options */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Sort By
                  </label>
                  <select
                    value={filters.sort}
                    onChange={(e) => handleSortChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200"
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Price Type
                  </label>
                  <select
                    value={filters.priceType || 'all'}
                    onChange={(e) => handlePriceFilter(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors duration-200"
                  >
                    {priceFilters.map(filter => (
                      <option key={filter.value} value={filter.value}>
                        {filter.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Active Filters and Clear */}
              <div className="flex justify-between items-center mt-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <span>Active filters:</span>
                  {filters.category !== 'all' && (
                    <span className="bg-primary-100 text-primary-800 px-2 py-1 rounded">
                      {categories.find(c => c.value === filters.category)?.label}
                    </span>
                  )}
                  {filters.priceType && filters.priceType !== 'all' && (
                    <span className="bg-primary-100 text-primary-800 px-2 py-1 rounded">
                      {priceFilters.find(p => p.value === filters.priceType)?.label}
                    </span>
                  )}
                </div>
                <button
                  onClick={clearFilters}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        <div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg border border-gray-200 p-4 animate-pulse">
                  <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
                  <div className="space-y-2">
                    <div className="bg-gray-200 h-4 rounded"></div>
                    <div className="bg-gray-200 h-4 rounded w-3/4"></div>
                    <div className="bg-gray-200 h-4 rounded w-1/2"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Prompts Grid */}
              {prompts.length > 0 ? (
                <div className={
                  viewMode === 'grid' 
                    ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
                    : 'space-y-4'
                }>
                  {prompts.map(prompt => (
                    <PromptCard key={prompt._id} prompt={prompt} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 transition-colors duration-300">
                  <Search className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No prompts found</h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Try adjusting your search or filters to find what you're looking for.
                  </p>
                </div>
              )}

              {/* Load More / Pagination Status */}
              {prompts.length > 0 && (
                <div className="flex flex-col items-center mt-8 space-y-4">
                  {/* Pagination Info */}
                  {pagination && (
                    <div className="text-sm text-gray-600">
                      Showing {prompts.length} of {pagination.totalPrompts} prompts
                      {pagination.totalPages > 1 && (
                        <span> • Page {pagination.currentPage} of {pagination.totalPages}</span>
                      )}
                    </div>
                  )}
                  
                  {/* Load More Button */}
                  {hasMorePrompts ? (
                    <button
                      onClick={handleLoadMore}
                      disabled={loading}
                      className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-gray-300 border-t-transparent rounded-full animate-spin"></div>
                          <span>Loading...</span>
                        </>
                      ) : (
                        <span>Load More Prompts</span>
                      )}
                    </button>
                  ) : isLastPage && prompts.length > 0 ? (
                    <div className="text-center py-4">
                      <p className="text-gray-500 text-sm">
                        You've reached the end! No more prompts to load.
                      </p>
                    </div>
                  ) : null}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default Explore