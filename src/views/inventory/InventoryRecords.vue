<template>
  <div class="inventory-records">
    <h2>库存变动记录</h2>
    
    <!-- 搜索条件 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="图书ID">
          <el-input v-model="searchForm.bookId" placeholder="请输入图书ID" />
        </el-form-item>
        <el-form-item label="变动类型">
          <el-select v-model="searchForm.changeType" placeholder="请选择变动类型" clearable>
            <el-option label="入库" :value="1" />
            <el-option label="出库" :value="2" />
            <el-option label="借出" :value="3" />
            <el-option label="归还" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 记录列表 -->
    <el-card>
      <template #header>
        <span>库存变动记录 (共{{ total }}条)</span>
      </template>
      
      <div v-if="loading" class="loading">
        <el-skeleton :rows="5" animated />
      </div>
      
      <div v-else-if="records.length === 0" class="empty">
        <el-empty description="暂无库存变动记录" />
      </div>
      
      <div v-else>
        <el-table :data="records" style="width: 100%">
          <el-table-column prop="bookTitle" label="图书名称" />
          <el-table-column prop="changeType" label="变动类型" width="100">
            <template #default="{ row }">
              <el-tag :type="getChangeTypeTag(row.changeType)">
                {{ getChangeTypeText(row.changeType) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="changeQuantity" label="变动数量" width="100">
            <template #default="{ row }">
              <span :class="row.changeType === 1 ? 'positive' : 'negative'">
                {{ row.changeType === 1 ? '+' : '-' }}{{ row.changeQuantity }}
              </span>
            </template>
          </el-table-column>
          <el-table-column prop="beforeQuantity" label="变动前" width="100" />
          <el-table-column prop="afterQuantity" label="变动后" width="100" />
          <el-table-column prop="operatorName" label="操作员" width="120" />
          <el-table-column prop="remarks" label="备注" />
          <el-table-column prop="createTime" label="操作时间" width="180">
            <template #default="{ row }">
              {{ formatDate(row.createTime) }}
            </template>
          </el-table-column>
        </el-table>
        
        <!-- 分页 -->
        <div class="pagination">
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
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useInventoryStore } from '../../stores/inventory'

const inventoryStore = useInventoryStore()

const records = ref([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const loading = ref(false)

const searchForm = ref({
  bookId: '',
  changeType: null
})

const fetchRecords = async () => {
  try {
    loading.value = true
    const params = {
      page: currentPage.value,
      size: pageSize.value,
      ...searchForm.value
    }
    
    await inventoryStore.fetchInventoryRecords(params)
    records.value = inventoryStore.inventoryRecords
    total.value = inventoryStore.total
  } catch (error) {
    ElMessage.error('获取记录失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchRecords()
}

const handleReset = () => {
  searchForm.value = {
    bookId: '',
    changeType: null
  }
  currentPage.value = 1
  fetchRecords()
}

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  fetchRecords()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  fetchRecords()
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

const getChangeTypeTag = (changeType) => {
  switch (changeType) {
    case 1: return 'success' // 入库
    case 2: return 'danger'  // 出库
    case 3: return 'warning' // 借出
    case 4: return 'info'    // 归还
    default: return 'info'
  }
}

const getChangeTypeText = (changeType) => {
  switch (changeType) {
    case 1: return '入库'
    case 2: return '出库'
    case 3: return '借出'
    case 4: return '归还'
    default: return '未知'
  }
}

onMounted(() => {
  fetchRecords()
})
</script>

<style scoped>
.inventory-records {
  padding: 20px;
  height: 100%;
  overflow-y: auto;
}

.search-card {
  margin-bottom: 20px;
}

.loading {
  padding: 20px;
}

.empty {
  padding: 40px 0;
  text-align: center;
}

.positive {
  color: #67c23a;
  font-weight: 500;
}

.negative {
  color: #f56c6c;
  font-weight: 500;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style> 