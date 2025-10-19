import React, { useEffect, useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { CheckCircle, ArrowRight, Loader } from 'lucide-react'
import { purchaseAPI } from '../utils/api'

const PurchaseSuccess = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [purchase, setPurchase] = useState(null)
  const [prompt, setPrompt] = useState(null)

  const sessionId = searchParams.get('session_id')
  const promptId = searchParams.get('prompt_id')

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId || !promptId) {
        navigate('/explore')
        return
      }

      try {
        const response = await purchaseAPI.verifySession(sessionId)
        
        if (response.data.verified) {
          setPurchase(response.data.purchase)
          setPrompt(response.data.prompt)
        }
      } catch (error) {
        console.error('Payment verification error:', error)
      } finally {
        setLoading(false)
      }
    }

    verifyPayment()
  }, [sessionId, promptId, navigate])

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin text-primary-600 mx-auto mb-4" />
          <p className="text-gray-600">Verifying your payment...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Payment Successful!
        </h1>
        
        {prompt && (
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">{prompt.title}</h2>
            <p className="text-gray-600 text-sm mb-2">{prompt.description}</p>
            <p className="text-green-600 font-medium">${prompt.price}</p>
          </div>
        )}
        
        <p className="text-gray-600 mb-6">
          Your purchase has been completed successfully. You now have access to the prompt content.
        </p>
        
        <div className="space-y-3">
          {promptId && (
            <Link
              to={`/prompt/${promptId}`}
              className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 flex items-center justify-center space-x-2"
            >
              <span>View Your Prompt</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
          
          <Link
            to="/dashboard"
            className="w-full border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50 block"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}

export default PurchaseSuccess