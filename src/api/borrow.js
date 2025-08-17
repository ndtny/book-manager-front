import request from '../utils/request'

// 借阅图书
export function borrowBook(data) {
  return request({
    url: '/api/borrow',
    method: 'post',
    data
  })
}



// 归还图书
export function returnBook(data) {
  return request({
    url: '/api/borrow/return',
    method: 'post',
    data
  })
}

// 获取借阅历史
export function getBorrowHistory() {
  return request({
    url: '/api/borrow/history',
    method: 'get'
  })
}

// 获取逾期记录（管理员）
export function getOverdueRecords() {
  return request({
    url: '/api/borrow/overdue',
    method: 'get'
  })
}

// 获取即将到期的记录
export function getExpiringRecords(expireDays = 3) {
  return request({
    url: '/api/borrow/expiring',
    method: 'get',
    params: { expireDays }
  })
}

// 获取借阅统计
export function getBorrowStatistics() {
  return request({
    url: '/api/borrow/statistics',
    method: 'get'
  })
}

// 获取热门图书统计
export function getPopularBooks(limit = 10) {
  return request({
    url: '/api/borrow/popular',
    method: 'get',
    params: { limit }
  })
}

// 获取借阅记录列表（分页查询）
export function getBorrowRecords(params) {
  return request({
    url: '/api/borrow/records',
    method: 'get',
    params
  })
}

// 获取借阅趋势数据
export function getBorrowTrend(params) {
  return request({
    url: '/api/statistics/borrow/trend',
    method: 'get',
    params
  })
}

// 发送催还通知
export function sendReminder(data) {
  return request({
    url: '/api/borrow/remind',
    method: 'post',
    data
  })
}

// 批量发送催还通知
export function sendBatchReminder(data) {
  return request({
    url: '/api/borrow/remind/batch',
    method: 'post',
    data
  })
}

// 获取借阅记录详情
export function getBorrowRecordDetail(id) {
  return request({
    url: `/api/borrow/record/${id}`,
    method: 'get'
  })
} 