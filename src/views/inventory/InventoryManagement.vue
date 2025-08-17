<template>
  <div class="inventory-management">
    <h2>库存管理</h2>
    
    <!-- 统计卡片 -->
    <div class="statistics">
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
          <el-card class="warning-card">
            <div class="stat-item">
              <div class="stat-number">{{ stats.lowStockCount || 0 }}</div>
              <div class="stat-label">库存预警</div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 操作按钮 -->
    <div class="actions">
      <el-button type="primary" @click="showInStock = true">图书入库</el-button>
      <el-button type="warning" @click="showOutStock = true">图书出库</el-button>
      <el-button @click="refreshData">刷新数据</el-button>
    </div>

    <!-- 库存预警 -->
    <el-card v-if="warnings.length > 0" class="warning-section">
      <template #header>
        <span>库存预警 ({{ warnings.length }}本)</span>
      </template>
      <el-table :data="warnings.slice(0, 5)">
        <el-table-column prop="bookTitle" label="图书名称" />
        <el-table-column prop="availableQuantity" label="当前库存" />
        <el-table-column label="操作">
          <template #default="{ row }">
            <el-button size="small" @click="handleInStock(row)">入库</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 入库对话框 -->
    <el-dialog v-model="showInStock" title="图书入库" width="500px">
      <el-form :model="inStockForm" label-width="100px">
        <el-form-item label="图书ID">
          <el-input v-model="inStockForm.bookId" />
        </el-form-item>
        <el-form-item label="入库数量">
          <el-input-number v-model="inStockForm.quantity" :min="1" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="inStockForm.remarks" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showInStock = false">取消</el-button>
        <el-button type="primary" @click="submitInStock">确认入库</el-button>
      </template>
    </el-dialog>

    <!-- 出库对话框 -->
    <el-dialog v-model="showOutStock" title="图书出库" width="500px">
      <el-form :model="outStockForm" label-width="100px">
        <el-form-item label="图书ID">
          <el-input v-model="outStockForm.bookId" />
        </el-form-item>
        <el-form-item label="出库数量">
          <el-input-number v-model="outStockForm.quantity" :min="1" />
        </el-form-item>
        <el-form-item label="出库原因">
          <el-input v-model="outStockForm.remarks" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showOutStock = false">取消</el-button>
        <el-button type="warning" @click="submitOutStock">确认出库</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useInventoryStore } from '../../stores/inventory'

const inventoryStore = useInventoryStore()

const stats = ref({})
const warnings = ref([])
const showInStock = ref(false)
const showOutStock = ref(false)

const inStockForm = ref({
  bookId: '',
  quantity: 1,
  remarks: ''
})

const outStockForm = ref({
  bookId: '',
  quantity: 1,
  remarks: ''
})

const fetchData = async () => {
  try {
    await Promise.all([
      inventoryStore.fetchInventoryStatistics(),
      inventoryStore.fetchInventoryWarnings()
    ])
    stats.value = inventoryStore.inventoryStatistics
    warnings.value = inventoryStore.warningBooks
  } catch (error) {
    ElMessage.error('获取数据失败')
  }
}

const refreshData = () => {
  fetchData()
}

const handleInStock = (book) => {
  inStockForm.value.bookId = book.id
  showInStock.value = true
}

const submitInStock = async () => {
  try {
    const result = await inventoryStore.inStock(inStockForm.value)
    if (result.success) {
      ElMessage.success('入库成功')
      showInStock.value = false
      fetchData()
    } else {
      ElMessage.error(result.message)
    }
  } catch (error) {
    ElMessage.error('入库失败')
  }
}

const submitOutStock = async () => {
  try {
    const result = await inventoryStore.outStock(outStockForm.value)
    if (result.success) {
      ElMessage.success('出库成功')
      showOutStock.value = false
      fetchData()
    } else {
      ElMessage.error(result.message)
    }
  } catch (error) {
    ElMessage.error('出库失败')
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.inventory-management {
  padding: 20px;
  height: 100%;
  overflow-y: auto;
}

.statistics {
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

.warning-card {
  border-left: 4px solid #f56c6c;
}

.warning-card .stat-number {
  color: #f56c6c;
}

.actions {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
}

.warning-section {
  margin-bottom: 20px;
}
</style> 