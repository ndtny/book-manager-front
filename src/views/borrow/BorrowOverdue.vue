<template>
  <div class="borrow-overdue-container">
    <el-card class="overdue-card">
      <template #header>
        <div class="card-header">
          <h3>超期管理</h3>
          <div class="header-actions">
            <el-button @click="refreshData" :loading="loading" type="primary">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </div>
      </template>

      <!-- 统计信息 -->
      <div class="statistics-section">
        <el-row :gutter="20">
          <el-col :span="8">
            <el-card class="stat-card overdue-stat">
              <div class="stat-content">
                <div class="stat-number">{{ overdueRecords.length }}</div>
                <div class="stat-label">超期图书总数</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card class="stat-card warning-stat">
              <div class="stat-content">
                <div class="stat-number">{{ expiringRecords.length }}</div>
                <div class="stat-label">即将到期图书</div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="8">
            <el-card class="stat-card info-stat">
              <div class="stat-content">
                <div class="stat-number">{{ totalOverdueDays }}</div>
                <div class="stat-label">总超期天数</div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 标签页 -->
      <el-tabs v-model="activeTab" class="overdue-tabs">
        <!-- 超期图书 -->
        <el-tab-pane label="超期图书" name="overdue">
          <div class="tab-header">
            <div class="tab-title">
              <el-icon><Warning /></el-icon>
              <span>超期图书列表</span>
            </div>
            <div class="tab-actions">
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
                批量催还 ({{ selectedRecords.length }})
              </el-button>
            </div>
          </div>

          <div v-if="loading" class="loading-container">
            <el-skeleton :rows="3" animated />
          </div>
          
          <div v-else-if="overdueRecords.length === 0" class="empty-state">
            <el-empty description="暂无超期图书" />
          </div>
          
          <div v-else class="records-list">
            <el-table
              :data="overdueRecords"
              @selection-change="handleSelectionChange"
              stripe
              border
              style="width: 100%"
              :max-height="500"
            >
              <el-table-column type="selection" width="55" />
              
              <el-table-column prop="id" label="记录ID" width="80" />
              
              <el-table-column label="用户信息" width="200">
                <template #default="{ row }">
                  <div class="user-info">
                    <div class="username">{{ row.username }}</div>
                    <div class="real-name">{{ row.realName }}</div>
                    <div class="contact-info">
                      <el-tag size="small" type="info">{{ row.email || '无邮箱' }}</el-tag>
                    </div>
                  </div>
                </template>
              </el-table-column>
              
              <el-table-column label="图书信息" min-width="250">
                <template #default="{ row }">
                  <div class="book-info">
                    <div class="book-title">{{ row.bookTitle }}</div>
                    <div class="book-author">{{ row.bookAuthor }}</div>
                    <div class="book-isbn">ISBN: {{ row.bookIsbn }}</div>
                    <div class="book-category">分类: {{ row.categoryName }}</div>
                  </div>
                </template>
              </el-table-column>
              
              <el-table-column prop="borrowDate" label="借阅时间" width="120">
                <template #default="{ row }">
                  {{ formatDate(row.borrowDate) }}
                </template>
              </el-table-column>
              
              <el-table-column prop="dueDate" label="应还时间" width="120">
                <template #default="{ row }">
                  <span class="overdue-date">{{ formatDate(row.dueDate) }}</span>
                </template>
              </el-table-column>
              
              <el-table-column label="超期天数" width="100">
                <template #default="{ row }">
                  <el-tag type="danger">{{ getOverdueDays(row.dueDate) }}天</el-tag>
                </template>
              </el-table-column>
              
              <el-table-column prop="remarks" label="备注" min-width="150" show-overflow-tooltip />
              
              <el-table-column label="操作" width="200" fixed="right">
                <template #default="{ row }">
                  <el-button
                    type="primary"
                    size="small"
                    @click="handleReturn(row)"
                  >
                    归还
                  </el-button>
                  
                  <el-button
                    type="warning"
                    size="small"
                    @click="handleRemind(row)"
                  >
                    催还
                  </el-button>
                  
                  <el-button
                    type="info"
                    size="small"
                    @click="handleViewDetail(row)"
                  >
                    详情
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- 即将到期 -->
        <el-tab-pane label="即将到期" name="expiring">
          <div class="tab-header">
            <div class="tab-title">
              <el-icon><Clock /></el-icon>
              <span>即将到期图书</span>
            </div>
            <div class="tab-actions">
              <el-button
                type="warning"
                :disabled="selectedRecords.length === 0"
                @click="handleBatchRemind"
              >
                <el-icon><Bell /></el-icon>
                批量提醒 ({{ selectedRecords.length }})
              </el-button>
            </div>
          </div>

          <div v-if="loading" class="loading-container">
            <el-skeleton :rows="3" animated />
          </div>
          
          <div v-else-if="expiringRecords.length === 0" class="empty-state">
            <el-empty description="暂无即将到期的图书" />
          </div>
          
          <div v-else class="records-list">
            <el-table
              :data="expiringRecords"
              @selection-change="handleSelectionChange"
              stripe
              border
              style="width: 100%"
              :max-height="500"
            >
              <el-table-column type="selection" width="55" />
              
              <el-table-column prop="id" label="记录ID" width="80" />
              
              <el-table-column label="用户信息" width="200">
                <template #default="{ row }">
                  <div class="user-info">
                    <div class="username">{{ row.username }}</div>
                    <div class="real-name">{{ row.realName }}</div>
                    <div class="contact-info">
                      <el-tag size="small" type="info">{{ row.email || '无邮箱' }}</el-tag>
                    </div>
                  </div>
                </template>
              </el-table-column>
              
              <el-table-column label="图书信息" min-width="250">
                <template #default="{ row }">
                  <div class="book-info">
                    <div class="book-title">{{ row.bookTitle }}</div>
                    <div class="book-author">{{ row.bookAuthor }}</div>
                    <div class="book-isbn">ISBN: {{ row.bookIsbn }}</div>
                    <div class="book-category">分类: {{ row.categoryName }}</div>
                  </div>
                </template>
              </el-table-column>
              
              <el-table-column prop="borrowDate" label="借阅时间" width="120">
                <template #default="{ row }">
                  {{ formatDate(row.borrowDate) }}
                </template>
              </el-table-column>
              
              <el-table-column prop="dueDate" label="应还时间" width="120">
                <template #default="{ row }">
                  <span class="expiring-date">{{ formatDate(row.dueDate) }}</span>
                </template>
              </el-table-column>
              
              <el-table-column label="剩余天数" width="100">
                <template #default="{ row }">
                  <el-tag type="warning">{{ getRemainingDays(row.dueDate) }}</el-tag>
                </template>
              </el-table-column>
              
              <el-table-column prop="remarks" label="备注" min-width="150" show-overflow-tooltip />
              
              <el-table-column label="操作" width="200" fixed="right">
                <template #default="{ row }">
                  <el-button
                    type="primary"
                    size="small"
                    @click="handleReturn(row)"
                  >
                    归还
                  </el-button>
                  
                  <el-button
                    type="warning"
                    size="small"
                    @click="handleRemind(row)"
                  >
                    提醒
                  </el-button>
                  
                  <el-button
                    type="info"
                    size="small"
                    @click="handleViewDetail(row)"
                  >
                    详情
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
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
        <el-form v-if="batchDialogType === 'remind'" :model="batchForm" label-width="80px">
          <el-form-item label="催还内容">
            <el-input
              v-model="batchForm.remindContent"
              type="textarea"
              :rows="3"
              placeholder="请输入催还通知内容（可选）"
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

    <!-- 详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="借阅记录详情"
      width="600px"
    >
      <div v-if="detailRecord" class="detail-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="记录ID">{{ detailRecord.id }}</el-descriptions-item>
          <el-descriptions-item label="借阅状态">
            <el-tag :type="detailRecord.status === 'BORROWED' ? 'warning' : 'success'">
              {{ detailRecord.status === 'BORROWED' ? '借阅中' : '已归还' }}
            </el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item label="用户名">{{ detailRecord.username }}</el-descriptions-item>
          <el-descriptions-item label="真实姓名">{{ detailRecord.realName }}</el-descriptions-item>
          
          <el-descriptions-item label="图书标题" :span="2">{{ detailRecord.bookTitle }}</el-descriptions-item>
          <el-descriptions-item label="作者">{{ detailRecord.bookAuthor }}</el-descriptions-item>
          <el-descriptions-item label="ISBN">{{ detailRecord.bookIsbn }}</el-descriptions-item>
          
          <el-descriptions-item label="图书分类">{{ detailRecord.categoryName }}</el-descriptions-item>
          <el-descriptions-item label="借阅时间">{{ formatDate(detailRecord.borrowDate) }}</el-descriptions-item>
          
          <el-descriptions-item label="应还时间">{{ formatDate(detailRecord.dueDate) }}</el-descriptions-item>
          <el-descriptions-item label="归还时间">{{ detailRecord.returnDate ? formatDate(detailRecord.returnDate) : '未归还' }}</el-descriptions-item>
          
          <el-descriptions-item label="超期天数" v-if="detailRecord.status === 'BORROWED'">
            <el-tag type="danger">{{ getOverdueDays(detailRecord.dueDate) }}天</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="剩余天数" v-if="detailRecord.status === 'BORROWED'">
            <el-tag type="warning">{{ getRemainingDays(detailRecord.dueDate) }}</el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item label="备注" :span="2">{{ detailRecord.remarks || '无' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDateTime(detailRecord.createTime) }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ formatDateTime(detailRecord.updateTime) }}</el-descriptions-item>
        </el-descriptions>
      </div>
      
      <template #footer>
        <el-button @click="detailDialogVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 催还通知对话框 -->
    <el-dialog
      v-model="remindDialogVisible"
      :title="remindDialogTitle"
      width="500px"
    >
      <div class="remind-dialog-content">
        <p>{{ remindDialogMessage }}</p>
        <el-form :model="remindForm" label-width="80px">
          <el-form-item label="通知内容">
            <el-input
              v-model="remindForm.content"
              type="textarea"
              :rows="4"
              placeholder="请输入催还通知内容（可选）"
            />
          </el-form-item>
        </el-form>
      </div>
      
      <template #footer>
        <el-button @click="remindDialogVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="confirmRemind"
          :loading="remindingId === selectedRecord?.id"
        >
          发送通知
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Warning, Clock, Delete, Bell } from '@element-plus/icons-vue'
import { useBorrowStore } from '../../stores/borrow'

const borrowStore = useBorrowStore()

// 响应式数据
const loading = ref(false)
const activeTab = ref('overdue')
const selectedRecords = ref([])
const returningId = ref(null)
const batchProcessing = ref(false)
const remindingId = ref(null)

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
  remarks: '',
  remindContent: ''
})

// 详情对话框相关
const detailDialogVisible = ref(false)
const detailRecord = ref(null)

// 催还对话框相关
const remindDialogVisible = ref(false)
const remindDialogTitle = ref('')
const remindDialogMessage = ref('')
const remindForm = ref({
  content: ''
})

// 计算属性
const overdueRecords = computed(() => borrowStore.overdueRecords)
const expiringRecords = computed(() => borrowStore.expiringRecords)
const totalOverdueDays = computed(() => {
  return overdueRecords.value.reduce((total, record) => {
    return total + getOverdueDays(record.dueDate)
  }, 0)
})

// 获取数据
const fetchData = async () => {
  try {
    loading.value = true
    await Promise.all([
      borrowStore.fetchOverdueRecords(),
      borrowStore.fetchExpiringRecords()
    ])
  } catch (error) {
    ElMessage.error('获取超期记录失败')
    console.error('获取超期记录失败:', error)
  } finally {
    loading.value = false
  }
}

// 刷新数据
const refreshData = () => {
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

// 格式化日期时间
const formatDateTime = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

// 获取超期天数
const getOverdueDays = (dueDate) => {
  if (!dueDate) return 0
  const due = new Date(dueDate)
  const now = new Date()
  const diffTime = now - due
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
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

// 处理提醒/催还
const handleRemind = async (record) => {
  const action = activeTab.value === 'overdue' ? '催还' : '提醒'
  
  selectedRecord.value = record
  remindDialogTitle.value = `${action}通知`
  remindDialogMessage.value = `确认向用户 ${record.username} 发送${action}通知吗？`
  remindForm.value.content = ''
  remindDialogVisible.value = true
}

// 查看详情
const handleViewDetail = async (record) => {
  try {
    const result = await borrowStore.getBorrowRecordDetail(record.id)
    
    if (result.success) {
      detailRecord.value = result.data
      detailDialogVisible.value = true
    } else {
      ElMessage.error(result.message || '获取详情失败')
    }
  } catch (error) {
    ElMessage.error('获取详情失败')
    console.error('获取详情失败:', error)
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
  batchDialogMessage.value = `确认归还选中的 ${selectedRecords.value.length} 本超期图书吗？`
  batchForm.value.remarks = ''
  batchDialogVisible.value = true
}

// 批量提醒/催还
const handleBatchRemind = () => {
  if (selectedRecords.value.length === 0) {
    ElMessage.warning('请选择要提醒的记录')
    return
  }
  
  const action = activeTab.value === 'overdue' ? '催还' : '提醒'
  
  batchDialogType.value = 'remind'
  batchDialogTitle.value = `批量${action}确认`
  batchDialogMessage.value = `确认向 ${selectedRecords.value.length} 个用户发送${action}通知吗？`
  batchDialogVisible.value = true
}

// 确认催还
const confirmRemind = async () => {
  if (!selectedRecord.value) return
  
  try {
    remindingId.value = selectedRecord.value.id
    const action = activeTab.value === 'overdue' ? '催还' : '提醒'
    
    const result = await borrowStore.sendReminder({
      borrowRecordId: selectedRecord.value.id,
      content: remindForm.value.content,
      type: action
    })

    if (result.success) {
      ElMessage.success(`${action}通知发送成功！`)
      remindDialogVisible.value = false
    } else {
      ElMessage.error(result.message || `${action}通知发送失败`)
    }
  } catch (error) {
    ElMessage.error('发送通知失败')
    console.error('发送通知失败:', error)
  } finally {
    remindingId.value = null
  }
}

// 确认批量操作
const confirmBatchAction = async () => {
  try {
    batchProcessing.value = true
    
    if (batchDialogType.value === 'return') {
      // 批量归还逻辑
      for (const record of selectedRecords.value) {
        await borrowStore.returnBook({
          borrowRecordId: record.id,
          remarks: batchForm.value.remarks
        })
      }
      ElMessage.success('批量归还成功！')
    } else if (batchDialogType.value === 'remind') {
      // 批量提醒逻辑
      const action = activeTab.value === 'overdue' ? '催还' : '提醒'
      const result = await borrowStore.sendBatchReminder({
        borrowRecordIds: selectedRecords.value.map(record => record.id),
        content: batchForm.value.remindContent,
        type: action
      })
      
      if (result.success) {
        ElMessage.success(`批量${action}通知发送成功！`)
      } else {
        ElMessage.error(result.message || `批量${action}通知发送失败`)
      }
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
.borrow-overdue-container {
  min-height: 100vh;
  padding: 20px;
  background-color: #f5f7fa;
}

.overdue-card {
  min-height: calc(100vh - 40px);
  background-color: white;
  border-radius: 8px;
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

.statistics-section {
  margin-bottom: 30px;
}

.stat-card {
  text-align: center;
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
}

.stat-content {
  padding: 20px;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 8px;
}

.overdue-stat .stat-number {
  color: #f56c6c;
}

.warning-stat .stat-number {
  color: #e6a23c;
}

.info-stat .stat-number {
  color: #409EFF;
}

.stat-label {
  color: #606266;
  font-size: 14px;
}

.overdue-tabs {
  margin-top: 20px;
}

.tab-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding: 15px 0;
  border-bottom: 1px solid #ebeef5;
}

.tab-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.tab-actions {
  display: flex;
  gap: 10px;
}

.loading-container {
  padding: 20px;
}

.empty-state {
  padding: 60px 0;
  text-align: center;
}

.records-list {
  margin-top: 20px;
  max-height: 600px;
  overflow-y: auto;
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

.contact-info {
  margin-top: 4px;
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

.book-isbn,
.book-category {
  font-size: 12px;
  color: #909399;
}

.overdue-date {
  color: #f56c6c;
  font-weight: 500;
}

.expiring-date {
  color: #e6a23c;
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

.remind-dialog-content p {
  margin: 0 0 20px 0;
  color: #303133;
  font-size: 16px;
}

.detail-content {
  padding: 20px 0;
}

.detail-content .el-descriptions {
  margin-bottom: 20px;
}

/* 自定义滚动条样式 */
.records-list::-webkit-scrollbar {
  width: 8px;
}

.records-list::-webkit-scrollbar-track {
  background: #f5f5f5;
  border-radius: 4px;
}

.records-list::-webkit-scrollbar-thumb {
  background: #c0c0c0;
  border-radius: 4px;
}

.records-list::-webkit-scrollbar-thumb:hover {
  background: #a0a0a0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .tab-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .tab-actions {
    width: 100%;
    justify-content: flex-end;
  }
  
  .records-list {
    max-height: 500px;
  }
}
</style> 