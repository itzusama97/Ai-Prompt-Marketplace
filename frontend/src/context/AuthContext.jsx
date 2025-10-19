import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { authAPI } from '../utils/api'
import toast from 'react-hot-toast'

const AuthContext = createContext()

const authReducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, loading: true }
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        loading: false,
        user: action.payload,
        isAuthenticated: true,
      }
    case 'LOGIN_FAIL':
      return {
        ...state,
        loading: false,
        user: null,
        isAuthenticated: false,
        error: action.payload,
      }
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        loading: false,
        error: null,
      }
    case 'UPDATE_USER':
      return {
        ...state,
        user: { ...state.user, ...action.payload },
      }
    case 'CLEAR_ERROR':
      return { ...state, error: null }
    default:
      return state
  }
}

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
}

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // Check if user is logged in on app start
  useEffect(() => {
    const token = localStorage.getItem('token')
    const userData = localStorage.getItem('user')

    if (token && userData) {
      try {
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: JSON.parse(userData),
        })
      } catch (error) {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
      }
    }
  }, [])

  const login = async (email, password) => {
    dispatch({ type: 'LOGIN_START' })
    try {
      const response = await authAPI.login({ email, password })
      
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data))
      
      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: response.data,
      })
      
      return response
    } catch (error) {
      dispatch({
        type: 'LOGIN_FAIL',
        payload: error.message,
      })
      toast.error(error.message)
      throw error
    }
  }

  const register = async (userData) => {
    dispatch({ type: 'LOGIN_START' })
    try {
      const response = await authAPI.register(userData)
      
      // Don't auto-login after registration
      dispatch({ type: 'LOGIN_FAIL', payload: null })
      
      return response
    } catch (error) {
      dispatch({
        type: 'LOGIN_FAIL',
        payload: error.message,
      })
      
      // Check if user already exists, allow them to login
      if (error.message.includes('already exists')) {
        toast.error('Email already exists. Please log in instead.')
      } else {
        toast.error(error.message)
      }
      throw error
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    dispatch({ type: 'LOGOUT' })
  }

  const updateProfile = (userData) => {
    dispatch({
      type: 'UPDATE_USER',
      payload: userData,
    })
    // Update localStorage
    const currentUser = JSON.parse(localStorage.getItem('user'))
    localStorage.setItem('user', JSON.stringify({ ...currentUser, ...userData }))
  }

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' })
  }

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        updateProfile,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}