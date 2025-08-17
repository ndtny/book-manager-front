import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as inventoryApi from '../api/inventory'

export const useInventoryStore = defineStore('inventory', () => {
  // 状态
  const bookInventory = ref(null)
  const inventoryRecords = ref([])
  const warningBooks = ref([])
  const inventoryStatistics = ref({})
  const loading = ref(false)
  const total = ref(0)
  const currentPage = ref(1)
  const pageSize = ref(10)

  // 计算属性
  const hasWarnings = computed(() => warningBooks.value.length > 0)
  const lowStockCount = computed(() => warningBooks.value.length)

  // 获取图书库存信息
  const fetchBookInventory = async (bookId) => {
    try {
      loading.value = true
      const response = await inventoryApi.getBookInventory(bookId)
      
      if (response.code === 200) {
        bookInventory.value = response.data
      }
      return response
    } catch (error) {
      console.error('获取图书库存失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 获取库存变动记录
  const fetchInventoryRecords = async (params = {}) => {
    try {
      loading.value = true
      const response = await inventoryApi.getInventoryRecords({
        page: currentPage.value,
        size: pageSize.value,
        ...params
      })
      
      if (response.code === 200) {
        inventoryRecords.value = response.data.records || []
        total.value = response.data.total || 0
        currentPage.value = response.data.current || 1
      }
      return response
    } catch (error) {
      console.error('获取库存变动记录失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 图书入库
  const inStock = async (data) => {
    try {
      loading.value = true
      const response = await inventoryApi.bookInStock(data)
      
      if (response.code === 200) {
        // 入库成功后刷新相关数据
        await Promise.all([
          fetchInventoryRecords(),
          fetchInventoryStatistics(),
          fetchInventoryWarnings()
        ])
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      console.error('图书入库失败:', error)
      return { success: false, message: error.message || '入库失败' }
    } finally {
      loading.value = false
    }
  }

  // 图书出库
  const outStock = async (data) => {
    try {
      loading.value = true
      const response = await inventoryApi.bookOutStock(data)
      
      if (response.code === 200) {
        // 出库成功后刷新相关数据
        await Promise.all([
          fetchInventoryRecords(),
          fetchInventoryStatistics(),
          fetchInventoryWarnings()
        ])
        return { success: true, data: response.data }
      } else {
        return { success: false, message: response.message }
      }
    } catch (error) {
      console.error('图书出库失败:', error)
      return { success: false, message: error.message || '出库失败' }
    } finally {
      loading.value = false
    }
  }

  // 获取库存预警信息
  const fetchInventoryWarnings = async (threshold = 5) => {
    try {
      loading.value = true
      const response = await inventoryApi.getInventoryWarnings(threshold)
      
      if (response.code === 200) {
        warningBooks.value = response.data.warningBooks || []
      }
      return response
    } catch (error) {
      console.error('获取库存预警失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 获取库存统计信息
  const fetchInventoryStatistics = async () => {
    try {
      loading.value = true
      const response = await inventoryApi.getInventoryStatistics()
      
      if (response.code === 200) {
        inventoryStatistics.value = response.data || {}
      }
      return response
    } catch (error) {
      console.error('获取库存统计失败:', error)
      throw error
    } finally {
      loading.value = false
    }
  }

  // 重置状态
  const resetState = () => {
    bookInventory.value = null
    inventoryRecords.value = []
    warningBooks.value = []
    inventoryStatistics.value = {}
    loading.value = false
    total.value = 0
    currentPage.value = 1
    pageSize.value = 10
  }

  return {
    // 状态
    bookInventory,
    inventoryRecords,
    warningBooks,
    inventoryStatistics,
    loading,
    total,
    currentPage,
    pageSize,
    
    // 计算属性
    hasWarnings,
    lowStockCount,
    
    // 方法
    fetchBookInventory,
    fetchInventoryRecords,
    inStock,
    outStock,
    fetchInventoryWarnings,
    fetchInventoryStatistics,
    resetState
  }
}) 