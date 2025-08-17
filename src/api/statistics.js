import request from '../utils/request'

// 获取借阅统计
export function getBorrowStatistics() {
  return request({
    url: '/api/statistics/borrow',
    method: 'get'
  })
}

// 获取库存统计
export function getInventoryStatistics() {
  return request({
    url: '/api/statistics/inventory',
    method: 'get'
  })
}

// 获取用户统计
export function getUserStatistics() {
  return request({
    url: '/api/statistics/user',
    method: 'get'
  })
}

// 获取热门图书统计
export function getPopularBookStatistics(limit) {
  return request({
    url: '/api/statistics/popular',
    method: 'get',
    params: { limit }
  })
}

// 获取借阅趋势
export function getBorrowTrend(params) {
  return request({
    url: '/api/statistics/borrow/trend',
    method: 'get',
    params
  })
}

// 导出统计数据
export function exportStatistics(data) {
  return request({
    url: '/api/statistics/export',
    method: 'post',
    data,
    responseType: 'blob' // 重要：设置响应类型为blob以处理文件下载
  })
}
