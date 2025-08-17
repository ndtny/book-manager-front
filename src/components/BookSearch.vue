<template>
  <div class="book-search">
    <el-card>
      <template #header>
        <div class="search-header">
          <span>图书搜索</span>
          <el-button type="primary" @click="handleAdd" v-if="isAdmin">
            添加图书
          </el-button>
        </div>
      </template>
      
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="搜索书名、作者、ISBN、出版社"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        
        <el-form-item label="书名">
          <el-input
            v-model="searchForm.title"
            placeholder="请输入书名"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="作者">
          <el-input
            v-model="searchForm.author"
            placeholder="请输入作者"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="ISBN">
          <el-input
            v-model="searchForm.isbn"
            placeholder="请输入ISBN"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="出版社">
          <el-input
            v-model="searchForm.publisher"
            placeholder="请输入出版社"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="分类">
          <el-select
            v-model="searchForm.categoryId"
            placeholder="请选择分类"
            clearable
          >
            <el-option
              v-for="category in categoryList"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
          >
            <el-option label="正常" :value="1" />
            <el-option label="下架" :value="0" />
          </el-select>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :loading="loading">
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { useBookStore } from '../stores/book'

const router = useRouter()
const userStore = useUserStore()
const bookStore = useBookStore()

const isAdmin = computed(() => userStore.user?.role === 'admin')
const loading = computed(() => bookStore.loading)
const categoryList = computed(() => bookStore.categoryList)

const searchForm = ref({
  keyword: '',
  title: '',
  author: '',
  isbn: '',
  publisher: '',
  categoryId: null,
  status: null
})

const emit = defineEmits(['search'])

onMounted(async () => {
  await bookStore.fetchCategoryList()
})

const handleSearch = () => {
  const params = {}
  Object.keys(searchForm.value).forEach(key => {
    if (searchForm.value[key] !== '' && searchForm.value[key] !== null) {
      params[key] = searchForm.value[key]
    }
  })
  emit('search', params)
}

const handleReset = () => {
  searchForm.value = {
    keyword: '',
    title: '',
    author: '',
    isbn: '',
    publisher: '',
    categoryId: null,
    status: null
  }
  emit('search', {})
}

const handleAdd = () => {
          router.push('/dashboard/book/add')
}
</script>

<style scoped>
.book-search {
  margin-bottom: 20px;
}

.search-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.el-form-item {
  margin-bottom: 15px;
}

.el-input,
.el-select {
  width: 200px;
}
</style> 