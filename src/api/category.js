import request from '../utils/request'

// 获取所有分类
export const getAllCategories = () => {
  return request({
    url: '/api/categories',
    method: 'get'
  })
}

// 获取启用的分类
export const getEnabledCategories = () => {
  return request({
    url: '/api/categories/enabled',
    method: 'get'
  })
}

// 获取分类详情
export const getCategoryById = (id) => {
  return request({
    url: `/api/categories/${id}`,
    method: 'get'
  })
}

// 添加分类
export const addCategory = (data) => {
  return request({
    url: '/api/categories',
    method: 'post',
    data
  })
}

// 更新分类
export const updateCategory = (id, data) => {
  return request({
    url: `/api/categories/${id}`,
    method: 'put',
    data
  })
}

// 删除分类
export const deleteCategory = (id) => {
  return request({
    url: `/api/categories/${id}`,
    method: 'delete'
  })
} 