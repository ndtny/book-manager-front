<template>
  <div class="book-list-container">
    <BookSearch @search="handleSearch" />
    
    <el-card>
      <template #header>
        <div class="list-header">
          <span>图书列表</span>
          <div class="header-actions">
            <el-button @click="handleRefresh" :loading="loading">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>
      
      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="6" animated />
      </div>
      
      <div v-else-if="!hasBooks" class="empty-container">
        <el-empty description="暂无图书数据" />
      </div>
      
      <div v-else class="book-grid">
        <BookCard
          v-for="book in bookList"
          :key="book.id"
          :book="book"
          @delete="handleDelete"
        />
      </div>
      
      <div class="pagination-container" v-if="total > 0">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBookStore } from '../../stores/book'
import { ElMessage } from 'element-plus'
import { Refresh } from '@element-plus/icons-vue'
import BookSearch from '../../components/BookSearch.vue'
import BookCard from '../../components/BookCard.vue'

const bookStore = useBookStore()

const loading = computed(() => bookStore.loading)
const bookList = computed(() => bookStore.bookList)
const hasBooks = computed(() => bookStore.hasBooks)
const total = computed(() => bookStore.total)
const currentPage = computed({
  get: () => bookStore.currentPage,
  set: (value) => bookStore.currentPage = value
})
const pageSize = computed({
  get: () => bookStore.pageSize,
  set: (value) => bookStore.pageSize = value
})

onMounted(async () => {
  await bookStore.fetchBookList()
})

const handleSearch = async (params) => {
  await bookStore.fetchBookList(params)
}

const handleRefresh = async () => {
  await bookStore.fetchBookList()
}

const handleSizeChange = async (size) => {
  pageSize.value = size
  await bookStore.fetchBookList()
}

const handleCurrentChange = async (page) => {
  currentPage.value = page
  await bookStore.fetchBookList()
}

const handleDelete = async (id) => {
  const success = await bookStore.deleteBook(id)
  if (success) {
    ElMessage.success('删除成功')
  }
}
</script>

<style scoped>
.book-list-container {
  height: 100%;
  overflow-y: auto;
}

.list-header {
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

.book-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.pagination-container {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}
</style> 