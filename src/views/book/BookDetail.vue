<template>
  <div class="book-detail-container">
    <el-card>
      <template #header>
        <div class="detail-header">
          <el-button @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            返回
          </el-button>
          <span>图书详情</span>
          <div class="header-actions" v-if="isAdmin">
            <el-button type="warning" @click="handleEdit">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="danger" @click="handleDelete">
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </div>
        </div>
      </template>
      
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="10" animated />
      </div>
      
      <div v-else-if="!bookDetail" class="empty-container">
        <el-empty description="图书不存在" />
      </div>
      
      <div v-else class="book-detail-content">
        <div class="book-cover-section">
          <el-image
            :src="bookDetail.coverImage || '/default-cover.jpg'"
            :alt="bookDetail.title"
            fit="cover"
            class="book-cover"
            @error="handleImageError"
          >
            <template #error>
              <div class="image-placeholder">
                <el-icon><Picture /></el-icon>
                <span>暂无封面</span>
              </div>
            </template>
          </el-image>
        </div>
        
        <div class="book-info-section">
          <h1 class="book-title">{{ bookDetail.title }}</h1>
          
          <el-descriptions :column="2" border>
            <el-descriptions-item label="作者">
              {{ bookDetail.author }}
            </el-descriptions-item>
            <el-descriptions-item label="ISBN">
              {{ bookDetail.isbn }}
            </el-descriptions-item>
            <el-descriptions-item label="出版社">
              {{ bookDetail.publisher }}
            </el-descriptions-item>
            <el-descriptions-item label="出版日期">
              {{ formatDate(bookDetail.publishDate) }}
            </el-descriptions-item>
            <el-descriptions-item label="分类">
              {{ getCategoryName(bookDetail.categoryId) }}
            </el-descriptions-item>
            <el-descriptions-item label="价格">
              ¥{{ bookDetail.price || '0.00' }}
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="bookDetail.status === 1 ? 'success' : 'danger'">
                {{ bookDetail.status === 1 ? '正常' : '下架' }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="总库存">
              {{ bookDetail.totalQuantity }}
            </el-descriptions-item>
            <el-descriptions-item label="可借阅">
              {{ bookDetail.availableQuantity }}
            </el-descriptions-item>
            <el-descriptions-item label="创建时间">
              {{ formatDateTime(bookDetail.createTime) }}
            </el-descriptions-item>
            <el-descriptions-item label="更新时间">
              {{ formatDateTime(bookDetail.updateTime) }}
            </el-descriptions-item>
          </el-descriptions>
          
          <div class="book-description" v-if="bookDetail.description">
            <h3>图书简介</h3>
            <p>{{ bookDetail.description }}</p>
          </div>
          
          <div class="book-actions">
            <el-button type="primary" size="large" @click="handleBorrow" v-if="canBorrow">
              <el-icon><Reading /></el-icon>
              借阅图书
            </el-button>
            <el-button type="warning" size="large" @click="handleBorrow" v-else-if="!isAdmin">
              <el-icon><Warning /></el-icon>
              暂无可借
            </el-button>
            <el-button type="info" size="large" disabled v-else>
              <el-icon><Warning /></el-icon>
              暂无可借阅
            </el-button>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBookStore } from '../stores/book'
import { useUserStore } from '../stores/user'
import { useBorrowStore } from '../stores/borrow'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  ArrowLeft, 
  Edit, 
  Delete, 
  Picture, 
  Reading, 
  Warning 
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const bookStore = useBookStore()
const userStore = useUserStore()
const borrowStore = useBorrowStore()

const bookId = computed(() => route.params.id)
const loading = computed(() => bookStore.loading)
const bookDetail = computed(() => bookStore.bookDetail)
const categoryList = computed(() => bookStore.categoryList)
const isAdmin = computed(() => userStore.user?.role === 'admin')
const canBorrow = computed(() => 
  bookDetail.value?.status === 1 && 
  bookDetail.value?.availableQuantity > 0
)

const fetchBookDetail = async () => {
  if (bookId.value) {
    await bookStore.fetchBookDetail(bookId.value)
  }
}

onMounted(async () => {
  if (bookId.value) {
    await bookStore.fetchBookDetail(bookId.value)
    await bookStore.fetchCategoryList()
  }
})

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString()
}

const formatDateTime = (datetime) => {
  if (!datetime) return '-'
  return new Date(datetime).toLocaleString()
}

const getCategoryName = (categoryId) => {
  if (!categoryId) return '-'
  const category = categoryList.value.find(c => c.id === categoryId)
  return category ? category.name : '-'
}

const handleImageError = () => {
  console.log('图片加载失败')
}

const goBack = () => {
  router.back()
}

const handleEdit = () => {
        router.push(`/dashboard/book/edit/${bookId.value}`)
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除图书《${bookDetail.value.title}》吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const success = await bookStore.deleteBook(bookId.value)
    if (success) {
      router.push('/dashboard/book/list')
    }
  } catch {
    // 用户取消删除
  }
}

const handleBorrow = async () => {
  if (!canBorrow.value) {
    ElMessage.warning('该图书暂无可借阅数量')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确认借阅《${bookDetail.value.title}》吗？`,
      '确认借阅',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    const result = await borrowStore.borrowBook({
      bookId: bookDetail.value.id
    })
    
    if (result.success) {
      ElMessage.success('借阅成功！')
      // 刷新图书详情
      await fetchBookDetail()
    } else {
      ElMessage.error(result.message || '借阅失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('借阅失败')
      console.error('借阅失败:', error)
    }
  }
}
</script>

<style scoped>
.book-detail-container {
  height: 100%;
  overflow-y: auto;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.loading-container {
  padding: 20px;
}

.empty-container {
  padding: 40px;
  text-align: center;
}

.book-detail-content {
  display: flex;
  gap: 30px;
  padding: 20px 0;
}

.book-cover-section {
  flex-shrink: 0;
}

.book-cover {
  width: 200px;
  height: 280px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 200px;
  height: 280px;
  background-color: #f5f5f5;
  border-radius: 8px;
  color: #999;
  font-size: 14px;
}

.image-placeholder .el-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.book-info-section {
  flex: 1;
}

.book-title {
  margin: 0 0 20px 0;
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.book-description {
  margin-top: 20px;
}

.book-description h3 {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #333;
}

.book-description p {
  margin: 0;
  line-height: 1.6;
  color: #666;
}

.book-actions {
  margin-top: 30px;
  text-align: center;
}

@media (max-width: 768px) {
  .book-detail-content {
    flex-direction: column;
    align-items: center;
  }
  
  .book-cover {
    width: 150px;
    height: 210px;
  }
  
  .image-placeholder {
    width: 150px;
    height: 210px;
  }
}
</style> 