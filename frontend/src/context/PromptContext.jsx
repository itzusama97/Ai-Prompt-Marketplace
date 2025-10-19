import React, { createContext, useContext, useReducer, useCallback } from 'react'
import { promptAPI } from '../utils/api'
import toast from 'react-hot-toast'

const PromptContext = createContext()

const promptReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_PROMPTS':
      return {
        ...state,
        prompts: action.payload.prompts,
        pagination: action.payload.pagination,
        loading: false,
      }
    case 'APPEND_PROMPTS':
      // Filter out duplicates when appending
      const existingIds = new Set(state.prompts.map(p => p._id))
      const newPrompts = action.payload.prompts.filter(p => !existingIds.has(p._id))
      return {
        ...state,
        prompts: [...state.prompts, ...newPrompts],
        pagination: action.payload.pagination,
        loading: false,
      }
    case 'SET_FILTERS':
      return {
        ...state,
        filters: { ...state.filters, ...action.payload },
      }
    case 'ADD_PROMPT':
      // Check if prompt already exists to prevent duplicates
      const existingPrompt = state.prompts.find(p => p._id === action.payload._id);
      if (existingPrompt) {
        return state;
      }
      return {
        ...state,
        prompts: [action.payload, ...state.prompts],
      }
    case 'UPDATE_PROMPT':
      return {
        ...state,
        prompts: state.prompts.map(prompt =>
          prompt._id === action.payload._id ? action.payload : prompt
        ),
      }
    case 'DELETE_PROMPT':
      return {
        ...state,
        prompts: state.prompts.filter(prompt => prompt._id !== action.payload),
      }
    case 'LIKE_PROMPT':
      return {
        ...state,
        prompts: state.prompts.map(prompt =>
          prompt._id === action.payload.promptId
            ? {
                ...prompt,
                likes: action.payload.likes,
                isLiked: action.payload.isLiked,
              }
            : prompt
        ),
        savedPrompts: state.savedPrompts.map(prompt =>
          prompt._id === action.payload.promptId
            ? {
                ...prompt,
                likes: action.payload.likes,
                isLiked: action.payload.isLiked,
              }
            : prompt
        ),
      }
    case 'SAVE_PROMPT':
      return {
        ...state,
        prompts: state.prompts.map(prompt =>
          prompt._id === action.payload.promptId
            ? {
                ...prompt,
                isSaved: action.payload.isSaved,
                saveCount: action.payload.saveCount,
              }
            : prompt
        ),
      }
    case 'SET_SAVED_PROMPTS':
      return {
        ...state,
        savedPrompts: action.payload,
        loading: false,
      }
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false }
    default:
      return state
  }
}

const initialState = {
  prompts: [],
  savedPrompts: [],
  loading: false,
  error: null,
  filters: {
    search: '',
    category: 'all',
    sort: 'newest',
    priceType: 'all',
    page: 1,
    limit: 12,
  },
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalPrompts: 0,
  },
}

export const PromptProvider = ({ children }) => {
  const [state, dispatch] = useReducer(promptReducer, initialState)

  const fetchPrompts = useCallback(async (filters = {}) => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const response = await promptAPI.getPrompts(filters)
      
      // If it's page 1, replace prompts; otherwise append
      if (filters.page === 1) {
        dispatch({
          type: 'SET_PROMPTS',
          payload: {
            prompts: response.data || [],
            pagination: response.pagination || { currentPage: 1, totalPages: 1, totalPrompts: 0 },
          },
        })
      } else {
        // For pagination, append new prompts
        dispatch({
          type: 'APPEND_PROMPTS',
          payload: {
            prompts: response.data || [],
            pagination: response.pagination || { currentPage: 1, totalPages: 1, totalPrompts: 0 },
          },
        })
      }
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message })
      toast.error(error.message)
    }
  }, [])

  const createPrompt = useCallback(async (promptData) => {
    try {
      const response = await promptAPI.createPrompt(promptData)
      dispatch({ type: 'ADD_PROMPT', payload: response.data })
      toast.success('Prompt created successfully!')
      return response
    } catch (error) {
      toast.error(error.message)
      throw error
    }
  }, [])

  const updatePrompt = useCallback(async (id, promptData) => {
    try {
      const response = await promptAPI.updatePrompt(id, promptData)
      dispatch({ type: 'UPDATE_PROMPT', payload: response.data })
      toast.success('Prompt updated successfully!')
      return response
    } catch (error) {
      toast.error(error.message)
      throw error
    }
  }, [])

  const deletePrompt = async (id) => {
    try {
      await promptAPI.deletePrompt(id)
      dispatch({ type: 'DELETE_PROMPT', payload: id })
      toast.success('Prompt deleted successfully!')
    } catch (error) {
      toast.error(error.message)
      throw error
    }
  }

  const likePrompt = async (id) => {
    try {
      const response = await promptAPI.likePrompt(id)
      dispatch({
        type: 'LIKE_PROMPT',
        payload: {
          promptId: id,
          likes: response.data.likes,
          isLiked: response.data.isLiked,
        },
      })
      return response
    } catch (error) {
      toast.error(error.message)
      throw error
    }
  }

  const savePrompt = async (id) => {
    try {
      const response = await promptAPI.savePrompt(id)
      dispatch({
        type: 'SAVE_PROMPT',
        payload: {
          promptId: id,
          isSaved: response.data.isSaved,
          saveCount: response.data.saveCount,
        },
      })
      toast.success(response.message)
      return response
    } catch (error) {
      toast.error(error.message)
      throw error
    }
  }

  const fetchSavedPrompts = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const response = await promptAPI.getSavedPrompts()
      dispatch({ type: 'SET_SAVED_PROMPTS', payload: response.data || [] })
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message })
      toast.error(error.message)
    }
  }, [])

  const setFilters = (filters) => {
    dispatch({ type: 'SET_FILTERS', payload: filters })
  }

  return (
    <PromptContext.Provider
      value={{
        ...state,
        fetchPrompts,
        fetchSavedPrompts,
        createPrompt,
        updatePrompt,
        deletePrompt,
        likePrompt,
        savePrompt,
        setFilters,
      }}
    >
      {children}
    </PromptContext.Provider>
  )
}

export const usePrompt = () => {
  const context = useContext(PromptContext)
  if (!context) {
    throw new Error('usePrompt must be used within a PromptProvider')
  }
  return context
}