import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authApi } from '../services/authApi'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,
      
      login: async (username, password) => {
        set({ loading: true, error: null })
        try {
          const response = await authApi.login(username, password)
          const { access_token } = response.data
          localStorage.setItem('access_token', access_token)
          
          const userResponse = await authApi.getCurrentUser()
          
          set({
            token: access_token,
            user: userResponse.data,
            isAuthenticated: true,
            loading: false,
            error: null
          })
          
          return { success: true }
        } catch (error) {
          set({
            loading: false,
            error: error.response?.data?.detail || '登录失败'
          })
          return { success: false, error: error.response?.data?.detail || '登录失败' }
        }
      },
      
      register: async (userData) => {
        set({ loading: true, error: null })
        try {
          await authApi.register(userData)
          
          const loginResult = await get().login(userData.username, userData.password)
          
          set({ loading: false })
          return loginResult
        } catch (error) {
          set({
            loading: false,
            error: error.response?.data?.detail || '注册失败'
          })
          return { success: false, error: error.response?.data?.detail || '注册失败' }
        }
      },
      
      logout: () => {
        localStorage.removeItem('access_token')
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          error: null
        })
      },
      
      checkAuth: async () => {
        set({ loading: true })
        try {
          const token = localStorage.getItem('access_token')
          if (!token) {
            set({ 
              isAuthenticated: false, 
              user: null, 
              token: null,
              loading: false 
            })
            return
          }
          
          const response = await authApi.getCurrentUser()
          set({
            user: response.data,
            token: token,
            isAuthenticated: true,
            loading: false
          })
        } catch (error) {
          console.error('Check auth error:', error)
          localStorage.removeItem('access_token')
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            loading: false
          })
        }
      },
      
      updateUser: async (userData) => {
        set({ loading: true, error: null })
        try {
          const response = await authApi.updateCurrentUser(userData)
          set({
            user: response.data,
            loading: false
          })
          return { success: true }
        } catch (error) {
          set({
            loading: false,
            error: error.response?.data?.detail || '更新失败'
          })
          return { success: false, error: error.response?.data?.detail || '更新失败' }
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ isAuthenticated: state.isAuthenticated })
    }
  )
)
