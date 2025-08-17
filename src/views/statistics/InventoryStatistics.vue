<template>
  <div class="inventory-statistics">
    <h2>库存统计</h2>
    
    <!-- 统计概览 -->
    <div class="statistics-overview">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-number">{{ stats.totalBooks || 0 }}</div>
              <div class="stat-label">图书种类</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-number">{{ stats.totalQuantity || 0 }}</div>
              <div class="stat-label">总库存量</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-number">{{ stats.totalAvailable || 0 }}</div>
              <div class="stat-label">可借数量</div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card>
            <div class="stat-item">
              <div class="stat-number">{{ stats.utilizationRate || '0%' }}</div>
              <div class="stat-label">利用率</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 详细统计 -->
    <el-card>
      <template #header>
        <span>库存详情</span>
      </template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="已借出数量">
          {{ stats.totalBorrowed || 0 }}
        </el-descriptions-item>
        <el-descriptions-item label="库存预警">
          {{ stats.lowStockCount || 0 }} 本
        </el-descriptions-item>
        <el-descriptions-item label="平均库存">
          {{ getAverageStock() }} 本/种
        </el-descriptions-item>
        <el-descriptions-item label="库存周转率">
          {{ getTurnoverRate() }}
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 导出对话框 -->
    <el-dialog v-model="exportDialogVisible" title="导出库存统计" width="500px">
      <el-form :model="exportForm" label-width="100px">
        <el-form-item label="导出格式">
          <el-radio-group v-model="exportForm.format">
            <el-radio label="excel">Excel</el-radio>
            <el-radio label="pdf">PDF</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-date-picker
            v-model="exportForm.dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="统计维度">
          <el-select v-model="exportForm.dimension" placeholder="请选择统计维度" style="width: 100%">
            <el-option label="按日统计" value="daily" />
            <el-option label="按周统计" value="weekly" />
            <el-option label="按月统计" value="monthly" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="exportDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmExport" :loading="exportLoading">
            确认导出
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 操作按钮 -->
    <div class="actions">
      <el-button type="primary" @click="refreshData" :loading="loading">
        刷新数据
      </el-button>
      <el-button type="success" @click="showExportDialog">
        导出统计
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useInventoryStore } from '../../stores/inventory'
import * as statisticsApi from '../../api/statistics'

const inventoryStore = useInventoryStore()

const stats = ref({})
const loading = ref(false)
const exportDialogVisible = ref(false)
const exportLoading = ref(false)

const exportForm = ref({
  format: 'excel',
  dateRange: null,
  dimension: 'daily'
})

const fetchStatistics = async () => {
  try {
    loading.value = true
    await inventoryStore.fetchInventoryStatistics()
    stats.value = inventoryStore.inventoryStatistics
  } catch (error) {
    ElMessage.error('获取统计数据失败')
  } finally {
    loading.value = false
  }
}

const refreshData = () => {
  fetchStatistics()
}

const showExportDialog = () => {
  exportDialogVisible.value = true
}

const confirmExport = async () => {
  try {
    exportLoading.value = true
    
    // 构建导出请求参数
    const exportRequest = {
      exportType: 'inventory',
      format: exportForm.value.format,
      dimension: exportForm.value.dimension
    }
    
    // 如果有选择时间范围，添加到请求中
    if (exportForm.value.dateRange && exportForm.value.dateRange.length === 2) {
      exportRequest.startDate = exportForm.value.dateRange[0]
      exportRequest.endDate = exportForm.value.dateRange[1]
    }
    
    // 调用导出API
    const response = await statisticsApi.exportStatistics(exportRequest)
    
    // 创建下载链接
    const blob = new Blob([response], {
      type: exportForm.value.format === 'excel' 
        ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        : 'application/pdf'
    })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    
    // 设置文件名
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
    const fileName = `库存统计_${timestamp}.${exportForm.value.format === 'excel' ? 'xlsx' : 'pdf'}`
    link.download = fileName
    
    // 触发下载
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('导出成功！')
    exportDialogVisible.value = false
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败，请重试')
  } finally {
    exportLoading.value = false
  }
}

const getAverageStock = () => {
  if (!stats.value.totalBooks) return 0
  return Math.round(stats.value.totalQuantity / stats.value.totalBooks)
}

const getTurnoverRate = () => {
  if (!stats.value.totalQuantity) return '0%'
  const rate = Math.round((stats.value.totalBorrowed / stats.value.totalQuantity) * 100)
  return rate + '%'
}

onMounted(() => {
  fetchStatistics()
})
</script>

<style scoped>
.inventory-statistics {
  padding: 20px;
  height: 100%;
  overflow-y: auto;
}

.statistics-overview {
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;
}

.stat-number {
  font-size: 32px;
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 8px;
}

.stat-label {
  color: #606266;
}

.actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
  justify-content: center;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-form-item) {
  margin-bottom: 20px;
}
</style> 