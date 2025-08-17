import request from '../utils/request'

// 获取用户列表（管理员）
export const getUserList = (params) => {
  return request({
    url: '/api/admin/users',
    method: 'get',
    params
  })
}

// 更新用户状态（管理员）
export const updateUserStatus = (userId, status) => {
  return request({
    url: `/api/admin/users/${userId}`,
    method: 'put',
    params: { status }
  })
} 