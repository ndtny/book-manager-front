import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login, register, getUserProfile, logout } from '../api/auth'

export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref(localStorage.getItem('token') || '')
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

  // 计算属性
  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => user.value?.role === 'admin')

  // 方法
  const setToken = (newToken) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }

  const setUser = (userData) => {
    user.value = userData
    localStorage.setItem('user', JSON.stringify(userData))
  }

  const clearAuth = () => {
    token.value = ''
    user.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  // 登录
  const loginUser = async (loginData) => {
    try {
      const response = await login(loginData)
      if (response.code === 200) {
        setToken(response.data.token)
        setUser(response.data.user)
        return { success: true, message: response.message }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: '登录失败，请稍后重试' }
    }
  }

  // 注册
  const registerUser = async (registerData) => {
    try {
      const response = await register(registerData)
      if (response.code === 200) {
        return { success: true, message: response.message }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: '注册失败，请稍后重试' }
    }
  }

  // 获取用户信息
  const fetchUserProfile = async () => {
    try {
      const response = await getUserProfile()
      if (response.code === 200) {
        setUser(response.data)
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      return { success: false, message: '获取用户信息失败' }
    }
  }

  // 登出
  const logoutUser = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('登出失败:', error)
    } finally {
      clearAuth()
    }
  }

  return {
    // 状态
    token,
    user,
    // 计算属性
    isLoggedIn,
    isAdmin,
    // 方法
    setToken,
    setUser,
    clearAuth,
    loginUser,
    registerUser,
    fetchUserProfile,
    logoutUser
  }
}) 