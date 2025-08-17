import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import * as bookApi from '../api/book'
import * as categoryApi from '../api/category'

export const useBookStore = defineStore('book', () => {
  // 状态
  const bookList = ref([])
  const bookDetail = ref(null)
  const categoryList = ref([])
  const loading = ref(false)
  const total = ref(0)
  const currentPage = ref(1)
  const pageSize = ref(10)

  // 计算属性
  const hasBooks = computed(() => bookList.value.length > 0)
  const enabledCategories = computed(() => 
    categoryList.value.filter(category => category.status === 1)
  )

  // 获取图书列表
  const fetchBookList = async (params = {}) => {
    try {
      loading.value = true
      const searchParams = {
        page: currentPage.value,
        size: pageSize.value,
        ...params
      }
      
      const response = await bookApi.getBookList(searchParams)
      if (response.code === 200) {
        bookList.value = response.data.records || []
        total.value = response.data.total || 0
        currentPage.value = response.data.current || 1
        pageSize.value = response.data.size || 10
      } else {
        ElMessage.error(response.message || '获取图书列表失败')
      }
    } catch (error) {
      console.error('获取图书列表失败:', error)
      ElMessage.error('获取图书列表失败')
    } finally {
      loading.value = false
    }
  }

  // 获取图书详情
  const fetchBookDetail = async (id) => {
    try {
      loading.value = true
      const response = await bookApi.getBookById(id)
      if (response.code === 200) {
        bookDetail.value = response.data
        return response.data
      } else {
        ElMessage.error(response.message || '获取图书详情失败')
        return null
      }
    } catch (error) {
      console.error('获取图书详情失败:', error)
      ElMessage.error('获取图书详情失败')
      return null
    } finally {
      loading.value = false
    }
  }

  // 添加图书
  const addBook = async (bookData) => {
    try {
      loading.value = true
      const response = await bookApi.addBook(bookData)
      if (response.code === 200) {
        ElMessage.success('添加图书成功')
        return response.data
      } else {
        ElMessage.error(response.message || '添加图书失败')
        return null
      }
    } catch (error) {
      console.error('添加图书失败:', error)
      ElMessage.error('添加图书失败')
      return null
    } finally {
      loading.value = false
    }
  }

  // 更新图书
  const updateBook = async (id, bookData) => {
    try {
      loading.value = true
      const response = await bookApi.updateBook(id, bookData)
      if (response.code === 200) {
        ElMessage.success('更新图书成功')
        return response.data
      } else {
        ElMessage.error(response.message || '更新图书失败')
        return null
      }
    } catch (error) {
      console.error('更新图书失败:', error)
      ElMessage.error('更新图书失败')
      return null
    } finally {
      loading.value = false
    }
  }

  // 删除图书
  const deleteBook = async (id) => {
    try {
      loading.value = true
      const response = await bookApi.deleteBook(id)
      if (response.code === 200) {
        ElMessage.success('删除图书成功')
        // 重新获取列表
        await fetchBookList()
        return true
      } else {
        ElMessage.error(response.message || '删除图书失败')
        return false
      }
    } catch (error) {
      console.error('删除图书失败:', error)
      ElMessage.error('删除图书失败')
      return false
    } finally {
      loading.value = false
    }
  }

  // 搜索图书
  const searchBooks = async (keyword) => {
    try {
      loading.value = true
      const response = await bookApi.searchBooks(keyword)
      if (response.code === 200) {
        bookList.value = response.data.books || []
        total.value = response.data.total || 0
        return response.data.books
      } else {
        ElMessage.error(response.message || '搜索图书失败')
        return []
      }
    } catch (error) {
      console.error('搜索图书失败:', error)
      ElMessage.error('搜索图书失败')
      return []
    } finally {
      loading.value = false
    }
  }

  // 更新图书状态
  const updateBookStatus = async (id, status) => {
    try {
      loading.value = true
      const response = await bookApi.updateBookStatus(id, status)
      if (response.code === 200) {
        ElMessage.success('更新图书状态成功')
        // 重新获取列表
        await fetchBookList()
        return true
      } else {
        ElMessage.error(response.message || '更新图书状态失败')
        return false
      }
    } catch (error) {
      console.error('更新图书状态失败:', error)
      ElMessage.error('更新图书状态失败')
      return false
    } finally {
      loading.value = false
    }
  }

  // 获取分类列表
  const fetchCategoryList = async () => {
    try {
      const response = await categoryApi.getAllCategories()
      if (response.code === 200) {
        categoryList.value = response.data || []
      } else {
        ElMessage.error(response.message || '获取分类列表失败')
      }
    } catch (error) {
      console.error('获取分类列表失败:', error)
      ElMessage.error('获取分类列表失败')
    }
  }

  // 上传图书封面
  const uploadBookCover = async (file) => {
    try {
      const response = await bookApi.uploadBookCover(file)
      if (response.code === 200) {
        ElMessage.success('上传封面成功')
        return response.data
      } else {
        ElMessage.error(response.message || '上传封面失败')
        return null
      }
    } catch (error) {
      console.error('上传封面失败:', error)
      ElMessage.error('上传封面失败')
      return null
    }
  }

  // 重置状态
  const resetState = () => {
    bookList.value = []
    bookDetail.value = null
    loading.value = false
    total.value = 0
    currentPage.value = 1
    pageSize.value = 10
  }

  return {
    // 状态
    bookList,
    bookDetail,
    categoryList,
    loading,
    total,
    currentPage,
    pageSize,
    
    // 计算属性
    hasBooks,
    enabledCategories,
    
    // 方法
    fetchBookList,
    fetchBookDetail,
    addBook,
    updateBook,
    deleteBook,
    searchBooks,
    updateBookStatus,
    fetchCategoryList,
    uploadBookCover,
    resetState
  }
}) 