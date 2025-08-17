<template>
  <div class="borrow-management-container">
    <el-card class="management-card">
      <template #header>
        <div class="card-header">
          <h3>借阅管理</h3>
          <div class="header-actions">
            <el-button @click="refreshData" :loading="loading" type="primary">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <!-- 搜索筛选 -->
      <div class="search-section">
        <el-form :model="searchForm" label-width="90px" class="search-form">
          <div class="form-row">
            <el-form-item label="用户">
              <el-input
                v-model="searchForm.username"
                placeholder="用户名或真实姓名"
                clearable
                style="width: 200px"
              />
            </el-form-item>
            
            <el-form-item label="图书">
              <el-input
                v-model="searchForm.bookTitle"
                placeholder="图书标题或作者"
                clearable
                style="width: 200px"
              />
            </el-form-item>
            
            <el-form-item label="状态">
              <el-select
                v-model="searchForm.status"
                placeholder="选择状态"
                clearable
                style="width: 150px"
              >
                <el-option label="借阅中" :value="1" />
                <el-option label="已归还" :value="2" />
                <el-option label="逾期" :value="3" />
              </el-select>
            </el-form-item>
          </div>
          
          <div class="form-row">
            <el-form-item label="借阅时间">
              <el-date-picker
                v-model="searchForm.dateRange"
                type="daterange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                format="YYYY-MM-DD"
                value-format="YYYY-MM-DD"
                style="width: 250px"
              />
            </el-form-item>
            
            <div style="margin-left: -6rem">
              <el-form-item>
                <el-button type="primary" @click="handleSearch" :loading="loading">
                  <el-icon><Search /></el-icon>
                  搜索
                </el-button>
              <el-button @click="handleReset">重置</el-button>
            </el-form-item>
          </div>
          </div>
        </el-form>
      </div>

      <!-- 批量操作 -->
      <div class="batch-actions">
        <el-button
          type="danger"
          :disabled="selectedRecords.length === 0"
          @click="handleBatchReturn"
        >
          <el-icon><Delete /></el-icon>
          批量归还 ({{ selectedRecords.length }})
        </el-button>
        
        <el-button
          type="warning"
          :disabled="selectedRecords.length === 0"
          @click="handleBatchRemind"
        >
          <el-icon><Bell /></el-icon>
          批量提醒 ({{ selectedRecords.length }})
        </el-button>
      </div>

      <!-- 数据表格 -->
      <div class="table-section">
        <el-table
          v-loading="loading"
          :data="borrowRecords"
          @selection-change="handleSelectionChange"
          stripe
          border
          style="width: 100%"
        >
                     <el-table-column type="selection" width="50" align="center" />
           
           <el-table-column type="index" label="序号" width="60" align="center" />
           
           <el-table-column label="用户信息" width="100" align="center">
             <template #default="{ row }">
               <div class="user-info">
                 <div class="username">{{ row.username }}</div>
               </div>
             </template>
           </el-table-column>
           
           <el-table-column label="图书信息" min-width="250" align="center">
             <template #default="{ row }">
               <div class="book-info">
                 <div class="book-title">{{ row.bookTitle }}</div>
               </div>
             </template>
           </el-table-column>
           
           <el-table-column prop="borrowDate" label="借阅时间" width="120" align="center">
             <template #default="{ row }">
               {{ formatDate(row.borrowDate) }}
             </template>
           </el-table-column>
           
           <el-table-column prop="dueDate" label="应还时间" width="120" align="center">
             <template #default="{ row }">
               <span :class="{ 'overdue': isOverdue(row.dueDate) }">
                 {{ formatDate(row.dueDate) }}
               </span>
             </template>
           </el-table-column>
           
           <el-table-column prop="returnDate" label="归还时间" width="120" align="center">
             <template #default="{ row }">
               {{ formatDate(row.returnDate) }}
             </template>
           </el-table-column>
           
           <el-table-column prop="status" label="状态" width="100" align="center">
             <template #default="{ row }">
               <el-tag :type="getStatusType(row.status)">
                 {{ getStatusText(row.status) }}
               </el-tag>
             </template>
           </el-table-column>
           
           <el-table-column label="剩余天数" width="120" align="center">
             <template #default="{ row }">
               <span :class="{ 'overdue': isOverdue(row.dueDate) }">
                 {{ getRemainingDays(row.dueDate) }}
               </span>
             </template>
           </el-table-column>
           
           <el-table-column prop="remarks" label="备注" min-width="120" align="center" show-overflow-tooltip />
           
                                   <el-table-column label="操作" width="140" fixed="right" align="center" header-align="center">
              <template #default="{ row }">
                <div style="text-align: left;">
                  <el-button
                    v-if="row.status === 1"
                    type="primary"
                    text
                    size="small"
                    @click="handleReturn(row)"
                  >
                    归还
                  </el-button>
                  
                  <el-button
                    v-if="row.status === 1 && !isOverdue(row.dueDate)"
                    type="warning"
                    text
                    size="small"
                    @click="handleRemind(row)"
                  >
                    提醒
                  </el-button>
                  
                  <el-button
                    type="info"
                    text
                    size="small"
                    @click="handleViewDetail(row)"
                  >
                    详情
                  </el-button>
                </div>
              </template>
            </el-table-column>
        </el-table>
      </div>

      <!-- 分页 -->
      <div class="pagination-section">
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

    <!-- 归还确认对话框 -->
    <el-dialog
      v-model="returnDialogVisible"
      title="归还确认"
      width="400px"
    >
      <div class="return-dialog-content">
        <p>确认归还《{{ selectedRecord?.bookTitle }}》吗？</p>
        <el-form :model="returnForm" label-width="80px">
          <el-form-item label="备注">
            <el-input
              v-model="returnForm.remarks"
              type="textarea"
              :rows="3"
              placeholder="请输入归还备注（可选）"
            />
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <el-button @click="returnDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="confirmReturn"
          :loading="returningId === selectedRecord?.id"
        >
          确认归还
        </el-button>
      </template>
    </el-dialog>

         <!-- 批量操作确认对话框 -->
     <el-dialog
       v-model="batchDialogVisible"
       :title="batchDialogTitle"
       width="400px"
     >
       <div class="batch-dialog-content">
         <p>{{ batchDialogMessage }}</p>
         <el-form v-if="batchDialogType === 'return'" :model="batchForm" label-width="80px">
           <el-form-item label="备注">
             <el-input
               v-model="batchForm.remarks"
               type="textarea"
               :rows="3"
               placeholder="请输入批量归还备注（可选）"
             />
           </el-form-item>
         </el-form>
       </div>
       
       <template #footer>
         <el-button @click="batchDialogVisible = false">取消</el-button>
         <el-button
           type="primary"
           @click="confirmBatchAction"
           :loading="batchProcessing"
         >
           确认操作
         </el-button>
       </template>
     </el-dialog>

     <!-- 借阅详情对话框 -->
     <el-dialog
       v-model="detailDialogVisible"
       title="借阅详情"
       width="600px"
     >
       <div class="detail-dialog-content" v-if="selectedRecord">
         <el-descriptions :column="2" border>
           <el-descriptions-item label="借阅记录ID">
             {{ selectedRecord.id }}
           </el-descriptions-item>
           <el-descriptions-item label="借阅状态">
             <el-tag :type="getStatusType(selectedRecord.status)">
               {{ getStatusText(selectedRecord.status) }}
             </el-tag>
           </el-descriptions-item>
           
           <el-descriptions-item label="用户名">
             {{ selectedRecord.username }}
           </el-descriptions-item>
           <el-descriptions-item label="真实姓名">
             {{ selectedRecord.realName }}
           </el-descriptions-item>
           
           <el-descriptions-item label="图书标题" :span="2">
             {{ selectedRecord.bookTitle }}
           </el-descriptions-item>
           
           <el-descriptions-item label="作者">
             {{ selectedRecord.bookAuthor }}
           </el-descriptions-item>
           <el-descriptions-item label="ISBN">
             {{ selectedRecord.bookIsbn }}
           </el-descriptions-item>
           
           <el-descriptions-item label="借阅时间">
             {{ formatDate(selectedRecord.borrowDate) }}
           </el-descriptions-item>
           <el-descriptions-item label="应还时间">
             <span :class="{ 'overdue': isOverdue(selectedRecord.dueDate) }">
               {{ formatDate(selectedRecord.dueDate) }}
             </span>
           </el-descriptions-item>
           
           <el-descriptions-item label="归还时间" v-if="selectedRecord.returnDate">
             {{ formatDate(selectedRecord.returnDate) }}
           </el-descriptions-item>
           <el-descriptions-item label="剩余天数" v-if="!selectedRecord.returnDate">
             <span :class="{ 'overdue': isOverdue(selectedRecord.dueDate) }">
               {{ getRemainingDays(selectedRecord.dueDate) }}
             </span>
           </el-descriptions-item>
           
           <el-descriptions-item label="备注" :span="2" v-if="selectedRecord.remarks">
             {{ selectedRecord.remarks }}
           </el-descriptions-item>
         </el-descriptions>
         
                   <!-- 操作按钮 -->
          <div class="detail-actions" v-if="selectedRecord.status === 1">
            <el-button
              type="primary"
              text
              @click="handleReturnFromDetail"
              :loading="returningId === selectedRecord.id"
            >
              归还图书
            </el-button>
            
            <el-button
              v-if="!isOverdue(selectedRecord.dueDate)"
              type="warning"
              text
              @click="handleRemindFromDetail"
            >
              发送提醒
            </el-button>
          </div>
       </div>
       
       <template #footer>
         <el-button @click="detailDialogVisible = false">关闭</el-button>
       </template>
     </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Search, Delete, Bell } from '@element-plus/icons-vue'
import { useBorrowStore } from '../../stores/borrow'

const borrowStore = useBorrowStore()

// 响应式数据
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const selectedRecords = ref([])
const returningId = ref(null)
const batchProcessing = ref(false)

// 搜索表单
const searchForm = ref({
  username: '',
  bookTitle: '',
  status: null,
  dateRange: []
})

// 对话框相关
const returnDialogVisible = ref(false)
const selectedRecord = ref(null)
const returnForm = ref({
  remarks: ''
})

const batchDialogVisible = ref(false)
const batchDialogTitle = ref('')
const batchDialogMessage = ref('')
const batchDialogType = ref('')
const batchForm = ref({
  remarks: ''
})

const detailDialogVisible = ref(false)

// 计算属性
const borrowRecords = computed(() => borrowStore.borrowRecords)
const total = computed(() => borrowStore.total)

// 获取数据
const fetchData = async () => {
  try {
    loading.value = true
    const params = {
      page: currentPage.value,
      size: pageSize.value,
      ...searchForm.value
    }
    
    // 处理日期范围
    if (searchForm.value.dateRange && searchForm.value.dateRange.length === 2) {
      params.startDate = searchForm.value.dateRange[0]
      params.endDate = searchForm.value.dateRange[1]
    }
    
    await borrowStore.fetchBorrowRecords(params)
  } catch (error) {
    ElMessage.error('获取借阅记录失败')
    console.error('获取借阅记录失败:', error)
  } finally {
    loading.value = false
  }
}

// 刷新数据
const refreshData = () => {
  fetchData()
}

// 搜索
const handleSearch = () => {
  currentPage.value = 1
  fetchData()
}

// 重置搜索
const handleReset = () => {
  searchForm.value = {
    username: '',
    bookTitle: '',
    status: null,
    dateRange: []
  }
  currentPage.value = 1
  fetchData()
}

// 分页处理
const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  fetchData()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  fetchData()
}

// 选择处理
const handleSelectionChange = (selection) => {
  selectedRecords.value = selection
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('zh-CN')
}

// 判断是否逾期
const isOverdue = (dueDate) => {
  if (!dueDate) return false
  return new Date(dueDate) < new Date()
}

// 获取剩余天数
const getRemainingDays = (dueDate) => {
  if (!dueDate) return '-'
  const due = new Date(dueDate)
  const now = new Date()
  const diffTime = due - now
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) {
    return `逾期${Math.abs(diffDays)}天`
  } else if (diffDays === 0) {
    return '今天到期'
  } else {
    return `剩余${diffDays}天`
  }
}

// 获取状态类型
const getStatusType = (status) => {
  switch (status) {
    case 1: return 'primary'
    case 2: return 'success'
    case 3: return 'danger'
    default: return 'info'
  }
}

// 获取状态文本
const getStatusText = (status) => {
  switch (status) {
    case 1: return '借阅中'
    case 2: return '已归还'
    case 3: return '逾期'
    default: return '未知'
  }
}

// 处理归还
const handleReturn = (record) => {
  selectedRecord.value = record
  returnForm.value.remarks = ''
  returnDialogVisible.value = true
}

// 确认归还
const confirmReturn = async () => {
  if (!selectedRecord.value) return
  
  try {
    returningId.value = selectedRecord.value.id
    const result = await borrowStore.returnBook({
      borrowRecordId: selectedRecord.value.id,
      remarks: returnForm.value.remarks
    })

    if (result.success) {
      ElMessage.success('归还成功！')
      returnDialogVisible.value = false
      detailDialogVisible.value = false // 关闭详情对话框
      await fetchData()
    } else {
      ElMessage.error(result.message || '归还失败')
    }
  } catch (error) {
    ElMessage.error('归还失败')
    console.error('归还失败:', error)
  } finally {
    returningId.value = null
  }
}

// 处理提醒
const handleRemind = async (record) => {
  try {
    await ElMessageBox.confirm(
      `确认向用户 ${record.username} 发送借阅提醒吗？`,
      '确认提醒',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    // 这里可以调用提醒API
    ElMessage.success('提醒发送成功！')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('提醒发送失败')
    }
  }
}

// 查看详情
const handleViewDetail = (record) => {
  selectedRecord.value = record
  detailDialogVisible.value = true
}

// 从详情对话框归还
const handleReturnFromDetail = () => {
  returnForm.value.remarks = ''
  returnDialogVisible.value = true
}

// 从详情对话框发送提醒
const handleRemindFromDetail = async () => {
  try {
    await ElMessageBox.confirm(
      `确认向用户 ${selectedRecord.value.username} 发送借阅提醒吗？`,
      '确认提醒',
      {
        confirmButtonText: '确认',
        cancelButtonText: '取消',
        type: 'info'
      }
    )
    
    // 这里可以调用提醒API
    ElMessage.success('提醒发送成功！')
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('提醒发送失败')
    }
  }
}

// 批量归还
const handleBatchReturn = () => {
  if (selectedRecords.value.length === 0) {
    ElMessage.warning('请选择要归还的记录')
    return
  }
  
  batchDialogType.value = 'return'
  batchDialogTitle.value = '批量归还确认'
  batchDialogMessage.value = `确认归还选中的 ${selectedRecords.value.length} 本图书吗？`
  batchForm.value.remarks = ''
  batchDialogVisible.value = true
}

// 批量提醒
const handleBatchRemind = () => {
  if (selectedRecords.value.length === 0) {
    ElMessage.warning('请选择要提醒的记录')
    return
  }
  
  batchDialogType.value = 'remind'
  batchDialogTitle.value = '批量提醒确认'
  batchDialogMessage.value = `确认向 ${selectedRecords.value.length} 个用户发送借阅提醒吗？`
  batchDialogVisible.value = true
}

// 确认批量操作
const confirmBatchAction = async () => {
  try {
    batchProcessing.value = true
    
    if (batchDialogType.value === 'return') {
      // 批量归还逻辑
      for (const record of selectedRecords.value) {
        if (record.status === 1) {
          await borrowStore.returnBook({
            borrowRecordId: record.id,
            remarks: batchForm.value.remarks
          })
        }
      }
      ElMessage.success('批量归还成功！')
    } else if (batchDialogType.value === 'remind') {
      // 批量提醒逻辑
      ElMessage.success('批量提醒发送成功！')
    }
    
    batchDialogVisible.value = false
    await fetchData()
  } catch (error) {
    ElMessage.error('批量操作失败')
    console.error('批量操作失败:', error)
  } finally {
    batchProcessing.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.borrow-management-container {
  height: 100%;
  overflow-y: auto;
}

.management-card {
  height: 100%;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  color: #303133;
}

 .search-section {
   margin-bottom: 20px;
   padding: 20px;
   background-color: #f8f9fa;
   border-radius: 8px;
 }

 .search-form {
   display: flex;
   flex-direction: column;
   gap: 16px;
 }

 .form-row {
   display: flex;
   gap: 20px;
   align-items: flex-start;
 }

 .form-row .el-form-item {
   margin-bottom: 0;
   flex: 0 0 auto;
 }

.batch-actions {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
}

.table-section {
  margin-bottom: 20px;
}

.pagination-section {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.username {
  font-weight: 500;
  color: #303133;
}

.real-name {
  font-size: 12px;
  color: #909399;
}

.book-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.book-title {
  font-weight: 500;
  color: #303133;
}

.book-author {
  font-size: 12px;
  color: #606266;
}

.book-isbn {
  font-size: 12px;
  color: #909399;
}

.overdue {
  color: #f56c6c;
  font-weight: 500;
}

.return-dialog-content,
.batch-dialog-content {
  padding: 20px 0;
}

 .return-dialog-content p,
 .batch-dialog-content p {
   margin: 0 0 20px 0;
   color: #303133;
   font-size: 16px;
 }

 .detail-dialog-content {
   padding: 20px 0;
 }

 .detail-actions {
   margin-top: 20px;
   display: flex;
   gap: 10px;
   justify-content: center;
 }

/* 响应式设计 */
@media (max-width: 768px) {
  .search-section .el-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  
  .search-section .el-form-item {
    margin-bottom: 0;
  }
  
  .batch-actions {
    flex-direction: column;
  }
}
</style> 