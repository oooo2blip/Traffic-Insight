import { create } from 'zustand'
import { aiAnalysisApi } from '../services/aiAnalysisApi'

export const useAIAnalysisStore = create((set, get) => ({
  analysisResult: null,
  loading: false,
  error: null,
  
  analyze: async (params = {}) => {
    set({ loading: true, error: null, analysisResult: null })
    try {
      const response = await aiAnalysisApi.analyze(params)
      set({
        analysisResult: response.data,
        loading: false
      })
      return response.data
    } catch (error) {
      set({
        loading: false,
        error: error.response?.data?.detail || '分析失败'
      })
      return null
    }
  },
  
  clearResult: () => {
    set({
      analysisResult: null,
      error: null
    })
  }
}))
