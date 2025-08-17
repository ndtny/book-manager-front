<template>
  <div class="inventory-warnings">
    <h2>库存预警</h2>
    
    <!-- 预警设置 -->
    <el-card class="warning-settings">
      <template #header>
        <span>预警设置</span>
      </template>
      <el-form :model="warningSettings" inline>
        <el-form-item label="预警阈值">
          <el-input-number
            v-model="warningSettings.threshold"
            :min="1"
            :max="100"
            @change="handleThresholdChange"
          />
          <span class="setting-tip">本（当库存低于此数量时发出预警）</span>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 预警列表 -->
    <el-card>
      <template #header>
        <span>库存预警列表 (共{{ warnings.length }}本图书)</span>
      </template>
      
      <div v-if="loading" class="loading">
        <el-skeleton :rows="5" animated />
      </div>
      
      <div v-else-if="warnings.length === 0" class="empty">
        <el-empty description="暂无库存预警" />
      </div>
      
      <div v-else>
        <el-table :data="warnings" style="width: 100%">
          <el-table-column prop="title" label="图书名称" />
          <el-table-column prop="author" label="作者" />
          <el-table-column prop="isbn" label="ISBN" />
          <el-table-column prop="categoryName" label="分类" />
          <el-table-column prop="totalQuantity" label="总库存" width="100" />
          <el-table-column prop="availableQuantity" label="可借数量" width="100">
            <template #default="{ row }">
              <el-tag type="danger">{{ row.availableQuantity }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="borrowedQuantity" label="已借数量" width="100" />
          <el-table-column label="预警等级" width="100">
            <template #default="{ row }">
              <el-tag :type="getWarningLevel(row.availableQuantity).type">
                {{ getWarningLevel(row.availableQuantity).text }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <el-button type="primary" size="small" @click="handleInStock(row)">
                入库
              </el-button>
              <el-button type="info" size="small" @click="viewBookDetail(row)">
                查看详情
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <!-- 入库对话框 -->
    <el-dialog v-model="showInStockDialog" title="图书入库" width="500px">
      <el-form :model="inStockForm" label-width="100px">
        <el-form-item label="图书名称">
          <el-input v-model="selectedBook.title" disabled />
        </el-form-item>
        <el-form-item label="当前库存">
          <el-input v-model="selectedBook.availableQuantity" disabled />
        </el-form-item>
        <el-form-item label="入库数量" prop="quantity">
          <el-input-number
            v-model="inStockForm.quantity"
            :min="1"
            :max="999"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注" prop="remarks">
          <el-input
            v-model="inStockForm.remarks"
            type="textarea"
            :rows="3"
            placeholder="请输入入库备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showInStockDialog = false">取消</el-button>
        <el-button type="primary" @click="submitInStock" :loading="submitting">
          确认入库
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useInventoryStore } from '../../stores/inventory'

const router = useRouter()
const inventoryStore = useInventoryStore()

const warnings = ref([])
const loading = ref(false)
const submitting = ref(false)
const showInStockDialog = ref(false)
const selectedBook = ref({})

const warningSettings = ref({
  threshold: 5
})

const inStockForm = ref({
  bookId: '',
  quantity: 1,
  remarks: ''
})

const fetchWarnings = async () => {
  try {
    loading.value = true
    await inventoryStore.fetchInventoryWarnings(warningSettings.value.threshold)
    warnings.value = inventoryStore.warningBooks
  } catch (error) {
    ElMessage.error('获取预警信息失败')
  } finally {
    loading.value = false
  }
}

const handleThresholdChange = () => {
  fetchWarnings()
}

const handleInStock = (book) => {
  selectedBook.value = book
  inStockForm.value.bookId = book.id
  inStockForm.value.quantity = 1
  inStockForm.value.remarks = ''
  showInStockDialog.value = true
}

const submitInStock = async () => {
  try {
    submitting.value = true
    const result = await inventoryStore.inStock(inStockForm.value)
    
    if (result.success) {
      ElMessage.success('入库成功！')
      showInStockDialog.value = false
      fetchWarnings()
    } else {
      ElMessage.error(result.message || '入库失败')
    }
  } catch (error) {
    ElMessage.error('入库失败')
  } finally {
    submitting.value = false
  }
}

const viewBookDetail = (book) => {
        router.push(`/dashboard/book/detail/${book.id}`)
}

const getWarningLevel = (quantity) => {
  if (quantity === 0) {
    return { type: 'danger', text: '无库存' }
  } else if (quantity <= 2) {
    return { type: 'danger', text: '严重不足' }
  } else if (quantity <= 5) {
    return { type: 'warning', text: '库存不足' }
  } else {
    return { type: 'info', text: '正常' }
  }
}

onMounted(() => {
  fetchWarnings()
})
</script>

<style scoped>
.inventory-warnings {
  padding: 20px;
  height: 100%;
  overflow-y: auto;
}

.warning-settings {
  margin-bottom: 20px;
}

.setting-tip {
  margin-left: 10px;
  color: #909399;
  font-size: 14px;
}

.loading {
  padding: 20px;
}

.empty {
  padding: 40px 0;
  text-align: center;
}
</style> 