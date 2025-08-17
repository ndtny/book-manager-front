<template>
  <el-card class="book-card" shadow="hover">
    <div class="book-cover">
      <el-image
        :src="book.coverImage || '/default-cover.jpg'"
        :alt="book.title"
        fit="cover"
        class="cover-image"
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
    
    <div class="book-info">
      <h3 class="book-title" :title="book.title">{{ book.title }}</h3>
      <p class="book-author">作者：{{ book.author }}</p>
      <p class="book-publisher">出版社：{{ book.publisher }}</p>
      <p class="book-isbn">ISBN：{{ book.isbn }}</p>
      <p class="book-price">价格：¥{{ book.price || '0.00' }}</p>
      <p class="book-status">
        状态：
        <el-tag :type="book.status === 1 ? 'success' : 'danger'" size="small">
          {{ book.status === 1 ? '正常' : '下架' }}
        </el-tag>
      </p>
      <p class="book-quantity">
        库存：{{ book.availableQuantity }}/{{ book.totalQuantity }}
      </p>
    </div>
    
    <div class="book-actions">
      <el-button type="primary" size="small" @click="handleView">
        查看详情
      </el-button>
      <el-button 
        v-if="isAdmin" 
        type="warning" 
        size="small" 
        @click="handleEdit"
      >
        编辑
      </el-button>
      <el-button 
        v-if="isAdmin" 
        type="danger" 
        size="small" 
        @click="handleDelete"
      >
        删除
      </el-button>
    </div>
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { ElMessageBox, ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'

const props = defineProps({
  book: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['edit', 'delete'])

const router = useRouter()
const userStore = useUserStore()

const isAdmin = computed(() => userStore.user?.role === 'admin')

const handleImageError = () => {
  console.log('图片加载失败')
}

const handleView = () => {
        router.push(`/dashboard/book/detail/${props.book.id}`)
}

const handleEdit = () => {
        router.push(`/dashboard/book/edit/${props.book.id}`)
}

const handleDelete = async () => {
  try {
    await ElMessageBox.confirm(
      `确定要删除图书《${props.book.title}》吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    emit('delete', props.book.id)
  } catch {
    // 用户取消删除
  }
}
</script>

<style scoped>
.book-card {
  width: 100%;
  max-width: 300px;
  margin-bottom: 20px;
  transition: transform 0.3s ease;
}

.book-card:hover {
  transform: translateY(-5px);
}

.book-cover {
  text-align: center;
  margin-bottom: 15px;
}

.cover-image {
  width: 120px;
  height: 160px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 120px;
  height: 160px;
  background-color: #f5f5f5;
  border-radius: 8px;
  color: #999;
  font-size: 12px;
}

.image-placeholder .el-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.book-info {
  margin-bottom: 15px;
}

.book-title {
  margin: 0 0 10px 0;
  font-size: 16px;
  font-weight: bold;
  color: #333;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.book-author,
.book-publisher,
.book-isbn,
.book-price,
.book-status,
.book-quantity {
  margin: 5px 0;
  font-size: 12px;
  color: #666;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.book-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.book-actions .el-button {
  flex: 1;
}
</style> 