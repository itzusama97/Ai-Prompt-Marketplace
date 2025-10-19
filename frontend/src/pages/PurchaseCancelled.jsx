import React, { useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { XCircle, ArrowLeft, CreditCard } from 'lucide-react'
import toast from 'react-hot-toast'

const PurchaseCancelled = () => {
  const [searchParams] = useSearchParams()
  const promptId = searchParams.get('prompt_id')

  useEffect(() => {
    toast.error('Payment was cancelled.')
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <XCircle className="w-8 h-8 text-red-600" />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Payment Cancelled
        </h1>
        
        <p className="text-gray-600 mb-6">
          Your payment was cancelled. No charges have been made to your account.
        </p>
        
        <div className="space-y-3">
          {promptId && (
            <Link
              to={`/prompt/${promptId}`}
              className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 flex items-center justify-center space-x-2"
            >
              <CreditCard className="w-4 h-4" />
              <span>Try Again</span>
            </Link>
          )}
          
          <Link
            to="/explore"
            className="w-full border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 flex items-center justify-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Browse Prompts</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default PurchaseCancelled