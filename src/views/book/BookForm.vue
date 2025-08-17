<template>
  <div class="book-form-container">
    <el-card>
      <template #header>
        <div class="form-header">
          <el-button @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            返回
          </el-button>
          <span>{{ isEdit ? '编辑图书' : '添加图书' }}</span>
        </div>
      </template>
      
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="book-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="ISBN" prop="isbn">
              <el-input
                v-model="formData.isbn"
                placeholder="请输入ISBN"
                :disabled="isEdit"
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="书名" prop="title">
              <el-input
                v-model="formData.title"
                placeholder="请输入书名"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="作者" prop="author">
              <el-input
                v-model="formData.author"
                placeholder="请输入作者"
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="出版社" prop="publisher">
              <el-input
                v-model="formData.publisher"
                placeholder="请输入出版社"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="分类" prop="categoryId">
              <el-select
                v-model="formData.categoryId"
                placeholder="请选择分类"
                style="width: 100%"
              >
                <el-option
                  v-for="category in enabledCategories"
                  :key="category.id"
                  :label="category.name"
                  :value="category.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-select
                v-model="formData.status"
                placeholder="请选择状态"
                style="width: 100%"
              >
                <el-option label="正常" :value="1" />
                <el-option label="下架" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="总库存" prop="totalQuantity">
              <el-input-number
                v-model="formData.totalQuantity"
                :min="0"
                placeholder="请输入总库存"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          
          <el-col :span="12">
            <el-form-item label="可借阅数量" prop="availableQuantity">
              <el-input-number
                v-model="formData.availableQuantity"
                :min="0"
                placeholder="请输入可借阅数量"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="图书简介" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="4"
            placeholder="请输入图书简介"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="loading">
            {{ isEdit ? '更新' : '添加' }}
          </el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBookStore } from '../stores/book'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const bookStore = useBookStore()

const formRef = ref()
const loading = ref(false)

const isEdit = computed(() => route.params.id)
const enabledCategories = computed(() => bookStore.enabledCategories)

const formData = ref({
  isbn: '',
  title: '',
  author: '',
  publisher: '',
  categoryId: null,
  totalQuantity: 0,
  availableQuantity: 0,
  status: 1,
  description: ''
})

const formRules = {
  isbn: [
    { required: true, message: '请输入ISBN', trigger: 'blur' }
  ],
  title: [
    { required: true, message: '请输入书名', trigger: 'blur' }
  ],
  author: [
    { required: true, message: '请输入作者', trigger: 'blur' }
  ],
  publisher: [
    { required: true, message: '请输入出版社', trigger: 'blur' }
  ],
  categoryId: [
    { required: true, message: '请选择分类', trigger: 'change' }
  ],
  totalQuantity: [
    { required: true, message: '请输入总库存', trigger: 'blur' }
  ],
  availableQuantity: [
    { required: true, message: '请输入可借阅数量', trigger: 'blur' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

onMounted(async () => {
  await bookStore.fetchCategoryList()
  
  if (isEdit.value) {
    await loadBookData()
  }
})

const loadBookData = async () => {
  const book = await bookStore.fetchBookDetail(route.params.id)
  if (book) {
    formData.value = {
      isbn: book.isbn || '',
      title: book.title || '',
      author: book.author || '',
      publisher: book.publisher || '',
      categoryId: book.categoryId || null,
      totalQuantity: book.totalQuantity || 0,
      availableQuantity: book.availableQuantity || 0,
      status: book.status || 1,
      description: book.description || ''
    }
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
    
    if (formData.value.totalQuantity < formData.value.availableQuantity) {
      ElMessage.error('可借阅数量不能大于总库存数量')
      return
    }
    
    loading.value = true
    
    let result
    if (isEdit.value) {
      result = await bookStore.updateBook(route.params.id, formData.value)
    } else {
      result = await bookStore.addBook(formData.value)
    }
    
    if (result) {
      ElMessage.success(isEdit.value ? '更新成功' : '添加成功')
      router.push('/dashboard/book/list')
    }
  } catch (error) {
    console.error('表单提交失败:', error)
  } finally {
    loading.value = false
  }
}

const handleReset = () => {
  formRef.value.resetFields()
}

const goBack = () => {
  router.back()
}
</script>

<style scoped>
.book-form-container {
  height: 100%;
  overflow-y: auto;
}

.form-header {
  display: flex;
  align-items: center;
  gap: 15px;
}

.book-form {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px 0;
}
</style> 