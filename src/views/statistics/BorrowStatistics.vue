<template>
  <div class="borrow-statistics-container">
    <el-card class="statistics-card">
      <template #header>
        <div class="card-header">
          <h3>借阅统计</h3>
          <div class="header-actions">
            <el-button @click="refreshData" :loading="loading" type="primary">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
            <el-button @click="showExportDialog" type="success">
              <el-icon><Download /></el-icon>
              导出统计
            </el-button>
          </div>
        </div>
      </template>

      <!-- 统计概览 -->
      <div class="overview-section">
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card class="overview-card total-card">
              <div class="overview-content">
                <div class="overview-icon">
                  <el-icon><Document /></el-icon>
                </div>
                <div class="overview-info">
                  <div class="overview-number">{{ borrowStatistics.totalBorrows || 0 }}</div>
                  <div class="overview-label">总借阅次数</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="overview-card current-card">
              <div class="overview-content">
                <div class="overview-icon">
                  <el-icon><Reading /></el-icon>
                </div>
                <div class="overview-info">
                  <div class="overview-number">{{ borrowStatistics.currentBorrows || 0 }}</div>
                  <div class="overview-label">当前借阅</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="overview-card overdue-card">
              <div class="overview-content">
                <div class="overview-icon">
                  <el-icon><Warning /></el-icon>
                </div>
                <div class="overview-info">
                  <div class="overview-number">{{ borrowStatistics.overdueCount || 0 }}</div>
                  <div class="overview-label">逾期未还</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card class="overview-card rate-card">
              <div class="overview-content">
                <div class="overview-icon">
                  <el-icon><TrendCharts /></el-icon>
                </div>
                <div class="overview-info">
                  <div class="overview-number">{{ borrowRate }}%</div>
                  <div class="overview-label">借阅率</div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 图表区域 -->
      <div class="charts-section">
        <el-row :gutter="20">
          <!-- 热门图书排行 -->
          <el-col :span="12">
            <el-card class="chart-card">
              <template #header>
                <div class="chart-header">
                  <h4>热门图书排行</h4>
                  <el-select v-model="popularLimit" @change="fetchPopularBooks" style="width: 120px">
                    <el-option label="前5名" :value="5" />
                    <el-option label="前10名" :value="10" />
                    <el-option label="前20名" :value="20" />
                  </el-select>
                </div>
              </template>
              
              <div v-if="loading" class="loading-container">
                <el-skeleton :rows="5" animated />
              </div>
              
              <div v-else-if="popularBooks.length === 0" class="empty-state">
                <el-empty description="暂无热门图书数据" />
              </div>
              
              <div v-else class="popular-books">
                <div class="popular-books-content">
                  <div
                    v-for="(book, index) in popularBooks"
                    :key="book.bookId"
                    class="popular-book-item"
                    :class="{ 'last-item': index === popularBooks.length - 1 }"
                  >
                    <div class="book-rank">
                      <span class="rank-number" :class="getRankClass(index + 1)">{{ index + 1 }}</span>
                    </div>
                    <div class="book-info">
                      <div class="book-title">{{ book.bookTitle }}</div>
                      <div class="book-author">{{ book.bookAuthor }}</div>
                      <div class="book-category">{{ book.categoryName }}</div>
                    </div>
                    <div class="book-stats">
                      <div class="borrow-count">{{ book.borrowCount }}次</div>
                      <div class="borrow-rate">{{ calculateBorrowRate(book) }}%</div>
                    </div>
                  </div>
                  <!-- 额外的底部空间 -->
                  <div class="bottom-spacer"></div>
                </div>
              </div>
            </el-card>
          </el-col>

          <!-- 借阅趋势图 -->
          <el-col :span="12">
            <el-card class="chart-card">
              <template #header>
                <div class="chart-header">
                  <h4>借阅趋势</h4>
                  <el-select v-model="trendPeriod" @change="generateTrendData" style="width: 120px">
                    <el-option label="最近7天" value="7" />
                    <el-option label="最近30天" value="30" />
                    <el-option label="最近90天" value="90" />
                  </el-select>
                </div>
              </template>
              
              <div class="trend-chart">
                <div v-if="loading" class="loading-container">
                  <el-skeleton :rows="5" animated />
                </div>
                <div v-else-if="borrowTrend.length === 0" class="empty-state">
                  <el-empty description="暂无趋势数据" />
                </div>
                <div v-else ref="trendChartRef" class="chart-container"></div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </div>

      <!-- 分类统计 -->
      <div class="category-section">
        <el-card class="category-card">
          <template #header>
            <h4>分类借阅统计</h4>
          </template>
          
          <div class="category-stats">
            <div class="category-item" v-for="category in categoryStats" :key="category.name">
              <div class="category-info">
                <div class="category-name">{{ category.name }}</div>
                <div class="category-count">{{ category.count }}次</div>
              </div>
              <div class="category-progress">
                <el-progress
                  :percentage="category.percentage"
                  :color="getCategoryColor(category.name)"
                  :show-text="false"
                />
              </div>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 用户活跃度 -->
      <div class="user-activity-section">
        <el-card class="activity-card">
          <template #header>
            <h4>用户借阅活跃度</h4>
          </template>
          
          <div class="activity-stats">
            <div class="activity-item">
              <div class="activity-label">活跃用户数</div>
              <div class="activity-value">{{ activeUsers }}</div>
            </div>
            <div class="activity-item">
              <div class="activity-label">平均借阅次数</div>
              <div class="activity-value">{{ averageBorrows }}</div>
            </div>
            <div class="activity-item">
              <div class="activity-label">最高借阅次数</div>
              <div class="activity-value">{{ maxBorrows }}</div>
            </div>
            <div class="activity-item">
              <div class="activity-label">借阅用户占比</div>
              <div class="activity-value">{{ userBorrowRate }}%</div>
            </div>
          </div>
        </el-card>
      </div>
    </el-card>

    <!-- 导出对话框 -->
    <el-dialog v-model="exportDialogVisible" title="导出借阅统计" width="500px">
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
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Refresh, Document, Reading, Warning, TrendCharts, Download } from '@element-plus/icons-vue'
import { useBorrowStore } from '../../stores/borrow'
import * as statisticsApi from '../../api/statistics'
import * as echarts from 'echarts/core'
import { LineChart } from 'echarts/charts'
import {
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'

// 注册必需的组件
echarts.use([
  TitleComponent,
  TooltipComponent,
  GridComponent,
  LegendComponent,
  LineChart,
  CanvasRenderer
])

const borrowStore = useBorrowStore()

// 响应式数据
const loading = ref(false)
const popularLimit = ref(10)
const trendPeriod = ref(30)
const trendChartRef = ref(null)
const trendChart = ref(null)

// 导出相关
const exportDialogVisible = ref(false)
const exportLoading = ref(false)
const exportForm = ref({
  format: 'excel',
  dateRange: null,
  dimension: 'daily'
})

// 计算属性
const borrowStatistics = computed(() => borrowStore.borrowStatistics)
const popularBooks = computed(() => borrowStore.popularBooks)
const borrowTrend = computed(() => borrowStore.borrowTrend)

// 借阅率计算
const borrowRate = computed(() => {
  const total = borrowStatistics.value.totalBorrows || 0
  const current = borrowStatistics.value.currentBorrows || 0
  if (total === 0) return 0
  return Math.round((current / total) * 100)
})

// 分类统计数据（模拟数据）
const categoryStats = computed(() => {
  const categories = [
    { name: '文学小说', count: 45, percentage: 30 },
    { name: '科技计算机', count: 38, percentage: 25 },
    { name: '历史传记', count: 25, percentage: 17 },
    { name: '教育考试', count: 22, percentage: 15 },
    { name: '其他', count: 20, percentage: 13 }
  ]
  return categories
})

// 用户活跃度数据（模拟数据）
const activeUsers = ref(156)
const averageBorrows = ref(3.2)
const maxBorrows = ref(12)
const userBorrowRate = ref(68)

// 获取数据
const fetchData = async () => {
  try {
    loading.value = true
    console.log('开始获取数据...')
    
    // 分别获取数据以便调试
    console.log('获取借阅统计...')
    await borrowStore.fetchBorrowStatistics()
    console.log('借阅统计数据:', borrowStatistics.value)
    
    console.log('获取热门图书...')
    await borrowStore.fetchPopularBooks(popularLimit.value)
    console.log('热门图书数据:', popularBooks.value)
    
    console.log('获取借阅趋势...')
    await borrowStore.fetchBorrowTrend({
      dimension: 'daily',
      days: parseInt(trendPeriod.value)
    })
    console.log('借阅趋势数据:', borrowTrend.value)
    
    console.log('数据获取完成', {
      borrowStatistics: borrowStatistics.value,
      popularBooks: popularBooks.value,
      borrowTrend: borrowTrend.value
    })
  } catch (error) {
    ElMessage.error('获取统计数据失败')
    console.error('获取统计数据失败:', error)
  } finally {
    loading.value = false
  }
}

// 刷新数据
const refreshData = () => {
  fetchData()
}

// 显示导出对话框
const showExportDialog = () => {
  exportDialogVisible.value = true
}

// 确认导出
const confirmExport = async () => {
  try {
    exportLoading.value = true
    
    // 构建导出请求参数
    const exportRequest = {
      exportType: 'borrow',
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
    const fileName = `借阅统计_${timestamp}.${exportForm.value.format === 'excel' ? 'xlsx' : 'pdf'}`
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

// 获取热门图书
const fetchPopularBooks = async () => {
  try {
    await borrowStore.fetchPopularBooks(popularLimit.value)
  } catch (error) {
    ElMessage.error('获取热门图书失败')
    console.error('获取热门图书失败:', error)
  }
}

// 生成趋势数据
const generateTrendData = async () => {
  try {
    console.log('生成趋势数据，参数:', {
      dimension: 'daily',
      days: parseInt(trendPeriod.value)
    })
    
    await borrowStore.fetchBorrowTrend({
      dimension: 'daily',
      days: parseInt(trendPeriod.value)
    })
    
    console.log('趋势数据获取完成:', borrowTrend.value)
    await nextTick()
    console.log('nextTick完成，准备初始化图表')
    initTrendChart()
  } catch (error) {
    ElMessage.error('获取趋势数据失败')
    console.error('获取趋势数据失败:', error)
  }
}

// 计算借阅率
const calculateBorrowRate = (book) => {
  const total = borrowStatistics.value.totalBorrows || 1
  return Math.round((book.borrowCount / total) * 100)
}

// 获取排名样式
const getRankClass = (rank) => {
  if (rank === 1) return 'rank-first'
  if (rank === 2) return 'rank-second'
  if (rank === 3) return 'rank-third'
  return 'rank-normal'
}

// 获取分类颜色
const getCategoryColor = (categoryName) => {
  const colors = {
    '文学小说': '#409EFF',
    '科技计算机': '#67C23A',
    '历史传记': '#E6A23C',
    '教育考试': '#F56C6C',
    '其他': '#909399'
  }
  return colors[categoryName] || '#909399'
}

// 计算间隔的辅助函数
const calculateInterval = (dataLength, windowWidth) => {
  if (windowWidth < 768) {
    // 移动端显示更少的标签
    if (dataLength > 20) return Math.floor(dataLength / 12)
    if (dataLength > 15) return Math.floor(dataLength / 10)
    if (dataLength > 7) return Math.floor(dataLength / 8)
    return 0
  } else {
    // 桌面端显示更多标签
    if (dataLength > 40) return Math.floor(dataLength / 25)
    if (dataLength > 30) return Math.floor(dataLength / 20)
    if (dataLength > 15) return Math.floor(dataLength / 15)
    if (dataLength > 7) return Math.floor(dataLength / 12)
    return 0
  }
}

// 初始化趋势图表
const initTrendChart = () => {
  console.log('=== 初始化趋势图表开始 ===')
  console.log('trendChartRef存在:', !!trendChartRef.value)
  console.log('borrowTrend数据:', borrowTrend.value)
  console.log('borrowTrend长度:', borrowTrend.value.length)
  console.log('borrowTrend类型:', typeof borrowTrend.value)
  
  if (!trendChartRef.value) {
    console.log('❌ 图表容器不存在')
    // 延迟重试
    setTimeout(() => {
      console.log('延迟重试初始化图表')
      initTrendChart()
    }, 1000)
    return
  }
  
  if (borrowTrend.value.length === 0) {
    console.log('❌ 趋势数据为空')
    return
  }
  
  // 销毁旧图表
  if (trendChart.value) {
    trendChart.value.dispose()
  }
  
  // 创建新图表
  try {
    console.log('创建ECharts实例...')
    trendChart.value = echarts.init(trendChartRef.value)
    console.log('ECharts实例创建成功:', trendChart.value)
  } catch (error) {
    console.error('创建ECharts实例失败:', error)
    // 延迟重试
    setTimeout(() => {
      console.log('延迟重试创建ECharts实例')
      initTrendChart()
    }, 1000)
    return
  }
  
  // 准备数据
  console.log('准备图表数据...')
  console.log('borrowTrend原始数据:', borrowTrend.value)
  
  const dates = borrowTrend.value.map(item => item.date)
  const values = borrowTrend.value.map(item => item.value)
  
  console.log('处理后的数据:', { dates, values })
  console.log('dates长度:', dates.length)
  console.log('values长度:', values.length)
  
  // 根据数据量和窗口大小计算显示间隔
  const dataLength = dates.length
  const interval = calculateInterval(dataLength, window.innerWidth)
  
  // 配置选项
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross',
        label: {
          backgroundColor: '#6a7985'
        }
      },
      formatter: function(params) {
        if (params && params.length > 0) {
          const data = params[0];
          const date = new Date(data.axisValue);
          const formattedDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
          return `${formattedDate}<br/>借阅次数: ${data.value}`;
        }
        return '';
      }
    },
                                       grid: {
         left: '3%',
         right: '4%',
         bottom: '35%',
         containLabel: true
       },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates,
                                                       axisLabel: {
           rotate: 45,
           fontSize: 6,
           interval: interval,
           margin: 30,
           formatter: function(value) {
             // 格式化日期显示，只显示月-日
             if (value) {
               const date = new Date(value);
               return `${date.getMonth() + 1}-${date.getDate()}`;
             }
             return value;
           }
         },
      axisTick: {
        alignWithLabel: true,
        interval: interval
      }
    },
    yAxis: {
      type: 'value',
      name: '借阅次数',
      nameTextStyle: {
        fontSize: 12
      }
    },
    series: [
      {
        name: '借阅次数',
        type: 'line',
        smooth: true,
        data: values,
        itemStyle: {
          color: '#409EFF'
        },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
              { offset: 1, color: 'rgba(64, 158, 255, 0.1)' }
            ]
          }
        },
        emphasis: {
          focus: 'series'
        }
      }
    ]
  }
  
  // 设置配置并渲染
  console.log('设置图表配置...')
  console.log('图表配置:', option)
  
  try {
    trendChart.value.setOption(option)
    console.log('✅ 图表渲染完成')
  } catch (error) {
    console.error('图表渲染失败:', error)
  }
  
  // 监听窗口大小变化
  const handleResize = () => {
    if (trendChart.value) {
      trendChart.value.resize()
      // 重新计算间隔并更新图表
      setTimeout(() => {
        const newInterval = calculateInterval(dates.length, window.innerWidth)
        const newOption = {
          xAxis: {
            axisLabel: {
              interval: newInterval
            },
            axisTick: {
              interval: newInterval
            }
          }
        }
        trendChart.value.setOption(newOption, false, true)
      }, 100)
    }
  }
  
  window.addEventListener('resize', handleResize)
}

// 监听趋势数据变化
watch(borrowTrend, (newTrend) => {
  console.log('趋势数据变化', newTrend)
  if (newTrend && newTrend.length > 0) {
    nextTick(() => {
      initTrendChart()
    })
  }
}, { deep: true })

// 页面加载时获取数据
onMounted(async () => {
  console.log('页面加载开始...')
  await fetchData()
  await nextTick()
  console.log('准备初始化图表...')
  
  // 延迟初始化图表，确保DOM完全渲染
  setTimeout(() => {
    console.log('延迟初始化图表')
    initTrendChart()
  }, 1000)
})
</script>

<style scoped>
.borrow-statistics-container {
  min-height: 100vh;
  padding: 20px;
  background-color: #f5f7fa;
}

.statistics-card {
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

.overview-section {
  margin-bottom: 30px;
}

.overview-card {
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.overview-card:hover {
  transform: translateY(-2px);
}

.overview-content {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
}

.overview-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: white;
}

.total-card .overview-icon {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.current-card .overview-icon {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.overdue-card .overview-icon {
  background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
  color: #e6a23c;
}

.rate-card .overview-icon {
  background: linear-gradient(135deg, #a8edea 0%, #fed6e3 100%);
  color: #409EFF;
}

.overview-info {
  flex: 1;
}

.overview-number {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 5px;
}

.overview-label {
  color: #606266;
  font-size: 14px;
}

.charts-section {
  margin-bottom: 30px;
  min-height: 400px;
}

.chart-card {
  height: 400px;
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-header h4 {
  margin: 0;
  color: #303133;
}

.loading-container {
  padding: 20px;
}

.empty-state {
  padding: 60px 0;
  text-align: center;
}

.popular-books {
  height: 600px;
  overflow-y: auto;
  padding-bottom: 100px;
  padding-right: 25px;
  scrollbar-width: thin;
  scrollbar-color: #c0c0c0 #f0f0f0;
}

.popular-books-content {
  padding-left: 5px;
  padding-top: 10px;
}

.bottom-spacer {
  height: 60px;
}

.popular-books::-webkit-scrollbar {
  width: 10px;
}

.popular-books::-webkit-scrollbar-track {
  background: #f5f5f5;
  border-radius: 5px;
}

.popular-books::-webkit-scrollbar-thumb {
  background: #d0d0d0;
  border-radius: 5px;
  border: 2px solid #f5f5f5;
}

.popular-books::-webkit-scrollbar-thumb:hover {
  background: #b0b0b0;
}

.popular-book-item {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 18px 0;
  border-bottom: 1px solid #f0f0f0;
  min-height: 70px;
}

.popular-book-item:last-child {
  border-bottom: none;
}

.popular-book-item.last-item {
  margin-bottom: 80px;
  padding-bottom: 80px;
}

.book-rank {
  flex-shrink: 0;
}

.rank-number {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 14px;
}

.rank-first {
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  color: #fff;
}

.rank-second {
  background: linear-gradient(135deg, #c0c0c0 0%, #e0e0e0 100%);
  color: #fff;
}

.rank-third {
  background: linear-gradient(135deg, #cd7f32 0%, #daa520 100%);
  color: #fff;
}

.rank-normal {
  background: #f5f5f5;
  color: #606266;
}

.book-info {
  flex: 1;
}

.book-title {
  font-weight: 500;
  color: #303133;
  margin-bottom: 4px;
}

.book-author {
  font-size: 12px;
  color: #606266;
  margin-bottom: 2px;
}

.book-category {
  font-size: 12px;
  color: #909399;
}

.book-stats {
  text-align: right;
  flex-shrink: 0;
}

.borrow-count {
  font-weight: bold;
  color: #409EFF;
  margin-bottom: 2px;
}

.borrow-rate {
  font-size: 12px;
  color: #909399;
}

.trend-chart {
  padding: 10px;
}

.chart-container {
  height: 400px;
  width: 100%;
}

.loading-container {
  padding: 10px;
}

.empty-state {
  padding: 40px;
  text-align: center;
}

.category-section {
  margin-bottom: 40px;
}

.category-card {
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.category-card h4 {
  margin: 0;
  color: #303133;
}

.category-stats {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 15px;
}

.category-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-width: 200px;
}

.category-name {
  font-weight: 500;
  color: #303133;
}

.category-count {
  font-size: 14px;
  color: #606266;
}

.category-progress {
  flex: 1;
}

.user-activity-section {
  margin-bottom: 40px;
}

.activity-card {
  border: none;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.activity-card h4 {
  margin: 0;
  color: #303133;
}

.activity-stats {
  display: flex;
  justify-content: space-around;
  gap: 20px;
}

.activity-item {
  text-align: center;
  flex: 1;
}

.activity-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 8px;
}

.activity-value {
  font-size: 24px;
  font-weight: bold;
  color: #409EFF;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .borrow-statistics-container {
    padding: 10px;
  }
  
  .overview-content {
    flex-direction: column;
    text-align: center;
    gap: 10px;
  }
  
  .activity-stats {
    flex-direction: column;
    gap: 15px;
  }
  
  .popular-book-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .book-stats {
    text-align: left;
  }
  
  .chart-card {
    height: 600px;
  }
  
  .popular-books {
    height: 500px;
  }
  
  .chart-container {
    height: 500px;
    min-height: 500px;
  }
}

@media (max-width: 1200px) {
  .chart-card {
    height: 700px;
  }
  
  .popular-books {
    height: 550px;
  }
  
  .chart-container {
    height: 550px;
    min-height: 550px;
  }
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