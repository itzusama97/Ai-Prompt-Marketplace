import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { usePrompt } from '../context/PromptContext'
import { Sparkles, TrendingUp, Users, Shield, ArrowRight, Zap, Star, Globe } from 'lucide-react'

const Home = () => {
  const { prompts, fetchPrompts } = usePrompt()

  useEffect(() => {
    fetchPrompts({ sort: 'trending', limit: 6 })
  }, [fetchPrompts])

  const features = [
    {
      icon: <Sparkles className="w-6 h-6" />,
      title: 'Premium Quality',
      description: 'Curated collection of high-performance AI prompts from expert creators.',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'Trending Content',
      description: 'Discover what\'s working right now with our real-time trending prompts.',
      gradient: 'from-purple-500 to-pink-500'
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: 'Expert Community',
      description: 'Join thousands of prompt engineers and AI enthusiasts worldwide.',
      gradient: 'from-green-500 to-emerald-500'
    },
    {
      icon: <Shield className="w-6 h-6" />,
      title: 'Secure & Instant',
      description: 'Safe payments with instant delivery and lifetime access.',
      gradient: 'from-orange-500 to-red-500'
    }
  ]

  const categories = [
    { name: 'ChatGPT', count: '2.4K', color: 'from-green-400 to-emerald-600', icon: '🤖' },
    { name: 'Midjourney', count: '1.8K', color: 'from-purple-400 to-violet-600', icon: '🎨' },
    { name: 'DALL-E', count: '1.2K', color: 'from-blue-400 to-cyan-600', icon: '🖼️' },
    { name: 'Claude', count: '890', color: 'from-orange-400 to-red-600', icon: '💭' },
  ]

  const stats = [
    { label: 'Active Creators', value: '10K+', icon: <Users className="w-5 h-5" /> },
    { label: 'Prompts Sold', value: '50K+', icon: <Zap className="w-5 h-5" /> },
    { label: 'Success Rate', value: '98%', icon: <Star className="w-5 h-5" /> },
    { label: 'Countries', value: '120+', icon: <Globe className="w-5 h-5" /> }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-20 pb-16 overflow-hidden">
        {/* Background Elements */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800"></div>
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-1000"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center animate-fade-in">
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
              Discover the Future of
              <span className="gradient-text block mt-2">AI Prompting</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              Unlock the full potential of AI with premium prompts crafted by experts. 
              Create, sell, and discover prompts that deliver exceptional results.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link to="/explore" className="btn-primary text-lg px-8 py-4 group">
                <span>Explore Prompts</span>
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link to="/register" className="btn-secondary text-lg px-8 py-4">
                Start Creating
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 animate-slide-up">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg text-white">
                    {stat.icon}
                  </div>
                </div>
                <div className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white dark:bg-gray-800 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose <span className="gradient-text">PromptVault</span>?
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Join the leading marketplace for AI prompts and unlock unlimited creative potential
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="card card-content text-center group animate-scale-in" style={{animationDelay: `${index * 100}ms`}}>
                <div className={`w-12 h-12 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center text-white mb-4 mx-auto group-hover:scale-110 transition-transform duration-300`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 animate-fade-in">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">Browse by AI Platform</h2>
            <p className="text-xl text-gray-600 dark:text-gray-300">Find prompts optimized for your favorite AI tools</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <Link
                key={index}
                to={`/explore?category=${category.name}`}
                className="card card-content text-center group hover:scale-105 transition-all duration-300 animate-scale-in"
                style={{animationDelay: `${index * 100}ms`}}
              >
                <div className={`w-16 h-16 bg-gradient-to-br ${category.color} rounded-2xl flex items-center justify-center text-2xl mb-4 mx-auto group-hover:rotate-12 transition-transform duration-300`}>
                  {category.icon}
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{category.name}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{category.count} prompts</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-32 h-32 bg-white/5 rounded-full animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/3 w-16 h-16 bg-white/10 rounded-full animate-pulse delay-500"></div>
        </div>
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fade-in">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Transform Your AI Experience?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of creators and discover the power of premium AI prompts. 
            Start your journey today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="inline-flex items-center justify-center px-8 py-4 bg-white text-blue-600 font-semibold rounded-xl hover:bg-gray-100 transition-all duration-200 shadow-xl">
              Get Started Free
            </Link>
            <Link to="/explore" className="inline-flex items-center justify-center px-8 py-4 border-2 border-white text-white font-semibold rounded-xl hover:bg-white hover:text-blue-600 transition-all duration-200">
              Browse Prompts
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home