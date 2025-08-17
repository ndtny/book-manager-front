import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as borrowApi from '../api/borrow'

export const useBorrowStore = defineStore('borrow', () => {
  // 状态
  const borrowHistory = ref([])
  const overdueRecords = ref([])
  const expiringRecords = ref([])
  const borrowStatistics = ref({})
  const popularBooks = ref([])
  const borrowRecords = ref([])
  const total = ref(0)
  const loading = ref(false)
  const borrowTrend = ref([])

  // 计算属性
  const hasOverdueBooks = computed(() => overdueRecords.value.length > 0)
  const hasExpiringBooks = computed(() => expiringRecords.value.length > 0)



  // 获取借阅历史
  const fetchBorrowHistory = async () => {
    try {
      loading.value = true
      const response = await borrowApi.getBorrowHistory()
      
      if (response.code === 200) {
        borrowHistory.value = response.data.borrowHistory || []
      }
    } catch (error) {
      console.error('获取借阅历史失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 获取逾期记录
  const fetchOverdueRecords = async () => {
    try {
      loading.value = true
      const response = await borrowApi.getOverdueRecords()
      
      if (response.code === 200) {
        overdueRecords.value = response.data.overdueRecords || []
      }
    } catch (error) {
      console.error('获取逾期记录失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 获取即将到期的记录
  const fetchExpiringRecords = async (expireDays = 3) => {
    try {
      loading.value = true
      const response = await borrowApi.getExpiringRecords(expireDays)
      
      if (response.code === 200) {
        expiringRecords.value = response.data.expiringRecords || []
      }
    } catch (error) {
      console.error('获取即将到期记录失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 获取借阅统计
  const fetchBorrowStatistics = async () => {
    try {
      loading.value = true
      const response = await borrowApi.getBorrowStatistics()
      
      if (response.code === 200) {
        borrowStatistics.value = response.data || {}
      }
    } catch (error) {
      console.error('获取借阅统计失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 获取热门图书统计
  const fetchPopularBooks = async (limit = 10) => {
    try {
      loading.value = true
      const response = await borrowApi.getPopularBooks(limit)
      
      if (response.code === 200) {
        popularBooks.value = response.data.popularBooks || []
      }
    } catch (error) {
      console.error('获取热门图书失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 获取借阅趋势数据
  const fetchBorrowTrend = async (params = {}) => {
    try {
      loading.value = true
      console.log('fetchBorrowTrend 开始，参数:', params)
      
      const response = await borrowApi.getBorrowTrend(params)
      console.log('fetchBorrowTrend 响应:', response)
      
      if (response.code === 200) {
        console.log('fetchBorrowTrend 完整响应数据:', response.data)
        borrowTrend.value = response.data.borrowTrend || []
        console.log('fetchBorrowTrend 设置数据:', borrowTrend.value)
        console.log('fetchBorrowTrend 数据类型:', typeof borrowTrend.value)
        console.log('fetchBorrowTrend 数据长度:', borrowTrend.value.length)
      } else {
        console.error('fetchBorrowTrend 响应错误:', response)
      }
    } catch (error) {
      console.error('获取借阅趋势失败:', error)
    } finally {
      loading.value = false
    }
  }

  // 获取借阅记录列表
  const fetchBorrowRecords = async (params) => {
    try {
      loading.value = true
      const response = await borrowApi.getBorrowRecords(params)
      
      if (response.code === 200) {
        borrowRecords.value = response.data.borrowRecords || []
        total.value = response.data.total || 0
      }
    } catch (error) {
      console.error('获取借阅记录失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 借阅图书
  const borrowBook = async (borrowData) => {
    try {
      loading.value = true
      const response = await borrowApi.borrowBook(borrowData)
      
      if (response.code === 200) {
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      console.error('借阅图书失败:', error)
      return { success: false, message: error.message || '借阅失败' }
    } finally {
      loading.value = false
    }
  }

  // 归还图书
  const returnBook = async (returnData) => {
    try {
      loading.value = true
      const response = await borrowApi.returnBook(returnData)
      
      if (response.code === 200) {
        // 归还成功后刷新相关数据
        await Promise.all([
          fetchOverdueRecords()
        ])
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      console.error('归还图书失败:', error)
      return { success: false, message: error.message || '归还失败' }
    } finally {
      loading.value = false
    }
  }

  // 发送催还通知
  const sendReminder = async (remindData) => {
    try {
      loading.value = true
      const response = await borrowApi.sendReminder(remindData)
      
      if (response.code === 200) {
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      console.error('发送催还通知失败:', error)
      return { success: false, message: error.message || '发送催还通知失败' }
    } finally {
      loading.value = false
    }
  }

  // 批量发送催还通知
  const sendBatchReminder = async (batchRemindData) => {
    try {
      loading.value = true
      const response = await borrowApi.sendBatchReminder(batchRemindData)
      
      if (response.code === 200) {
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      console.error('批量发送催还通知失败:', error)
      return { success: false, message: error.message || '批量发送催还通知失败' }
    } finally {
      loading.value = false
    }
  }

  // 获取借阅记录详情
  const getBorrowRecordDetail = async (id) => {
    try {
      loading.value = true
      const response = await borrowApi.getBorrowRecordDetail(id)
      
      if (response.code === 200) {
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      console.error('获取借阅记录详情失败:', error)
      return { success: false, message: error.message || '获取借阅记录详情失败' }
    } finally {
      loading.value = false
    }
  }

  // 重置状态
  const resetState = () => {
    borrowHistory.value = []
    overdueRecords.value = []
    expiringRecords.value = []
    borrowStatistics.value = {}
    popularBooks.value = []
    borrowRecords.value = []
    total.value = 0
    borrowTrend.value = []
    loading.value = false
  }

  return {
    // 状态
    borrowHistory,
    overdueRecords,
    expiringRecords,
    borrowStatistics,
    popularBooks,
    borrowRecords,
    total,
    loading,
    borrowTrend,
    
    // 计算属性
    hasOverdueBooks,
    hasExpiringBooks,
    
    // 方法
    fetchBorrowHistory,
    fetchOverdueRecords,
    fetchExpiringRecords,
    fetchBorrowStatistics,
    fetchPopularBooks,
    fetchBorrowTrend,
    fetchBorrowRecords,
    borrowBook,
    returnBook,
    sendReminder,
    sendBatchReminder,
    getBorrowRecordDetail,
    resetState
  }
}) 