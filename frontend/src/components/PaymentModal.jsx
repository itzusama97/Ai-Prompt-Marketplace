import React, { useState } from 'react'
import { purchaseAPI } from '../utils/api'
import { X, Loader, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

const PaymentModal = ({ prompt, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false)

  const handlePurchase = async () => {
    setLoading(true)
    try {
      const response = await purchaseAPI.createCheckout({ promptId: prompt._id })
      
      // Redirect to Stripe Checkout
      window.location.href = response.data.url
    } catch (error) {
      console.error('Failed to create checkout:', error)
      toast.error(error.message || 'Failed to initiate payment')
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Purchase Prompt</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Prompt Info */}
        <div className="mb-6">
          {prompt.outputImage && (
            <img
              src={prompt.outputImage}
              alt={prompt.title}
              className="w-full h-32 object-cover rounded-lg mb-3"
            />
          )}
          <h4 className="font-semibold text-gray-900 mb-1">{prompt.title}</h4>
          <p className="text-gray-600 text-sm mb-3">{prompt.description}</p>
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-gray-900">${prompt.price}</span>
            <span className="text-sm text-gray-500 capitalize">{prompt.category}</span>
          </div>
        </div>

        {/* Features */}
        <div className="mb-6 space-y-2">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span>Full access to prompt content</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span>Lifetime access</span>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-green-500" />
            <span>Copy to clipboard</span>
          </div>
        </div>

        {/* Payment Button */}
        <button
          onClick={handlePurchase}
          disabled={loading}
          className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {loading && <Loader className="w-4 h-4 animate-spin" />}
          <span>
            {loading ? 'Processing...' : `Pay $${prompt.price}`}
          </span>
        </button>

        {/* Security Notice */}
        <p className="text-xs text-gray-500 text-center mt-4">
          Secure payment processed by Stripe. Your payment information is safe and encrypted.
        </p>
      </div>
    </div>
  )
}

export default PaymentModal