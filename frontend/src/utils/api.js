import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    let message = error.response?.data?.message || error.message || 'Something went wrong'
    
    // Handle network errors (backend not running)
    if (error.code === 'ERR_NETWORK' || error.code === 'ECONNREFUSED') {
      message = 'Backend server is not running. Please start the backend server.'
    }
    
    // Auto logout if token is invalid
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    
    return Promise.reject(new Error(message))
  }
)

// Auth APIs
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),
}

// Prompt APIs
export const promptAPI = {
  getPrompts: (params) => api.get('/prompts', { params }),
  getPrompt: (id) => api.get(`/prompts/${id}`),
  createPrompt: (data) => {
    return api.post('/prompts', data, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  updatePrompt: (id, data) => api.put(`/prompts/${id}`, data),
  deletePrompt: (id) => api.delete(`/prompts/${id}`),
  likePrompt: (id) => api.put(`/prompts/${id}/like`),
  savePrompt: (id) => api.put(`/prompts/${id}/save`),
  getSavedPrompts: () => api.get('/prompts/saved'),
}

// Comment APIs
export const commentAPI = {
  getComments: (promptId) => api.get(`/comments/${promptId}`),
  addComment: (data) => api.post('/comments', data),
  deleteComment: (id) => api.delete(`/comments/${id}`),
}

// Purchase APIs
export const purchaseAPI = {
  createCheckout: (data) => api.post('/purchases/checkout', data),
  getUserPurchases: (userId) => api.get(`/purchases/user/${userId}`),
  verifySession: (sessionId) => api.get(`/purchases/verify-session/${sessionId}`),
  getPurchaseStats: () => api.get('/purchases/stats'),  // Add this
};

export default api