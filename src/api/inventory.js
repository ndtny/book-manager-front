import request from '../utils/request'

// 获取图书库存信息
export function getBookInventory(bookId) {
  return request({
    url: `/api/inventory/book/${bookId}`,
    method: 'get'
  })
}

// 获取库存变动记录
export function getInventoryRecords(params) {
  return request({
    url: '/api/inventory/records',
    method: 'get',
    params
  })
}

// 图书入库
export function bookInStock(data) {
  return request({
    url: '/api/inventory/in-stock',
    method: 'post',
    data
  })
}

// 图书出库
export function bookOutStock(data) {
  return request({
    url: '/api/inventory/out-stock',
    method: 'post',
    data
  })
}

// 获取库存预警信息
export function getInventoryWarnings(threshold) {
  return request({
    url: '/api/inventory/warnings',
    method: 'get',
    params: { threshold }
  })
}

// 获取库存统计信息
export function getInventoryStatistics() {
  return request({
    url: '/api/inventory/statistics',
    method: 'get'
  })
} 