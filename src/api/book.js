import request from '../utils/request'

// 获取图书列表
export const getBookList = (params) => {
  return request({
    url: '/api/books',
    method: 'get',
    params
  })
}

// 获取图书详情
export const getBookById = (id) => {
  return request({
    url: `/api/books/${id}`,
    method: 'get'
  })
}

// 添加图书
export const addBook = (data) => {
  return request({
    url: '/api/books',
    method: 'post',
    data
  })
}

// 更新图书
export const updateBook = (id, data) => {
  return request({
    url: `/api/books/${id}`,
    method: 'put',
    data
  })
}

// 删除图书
export const deleteBook = (id) => {
  return request({
    url: `/api/books/${id}`,
    method: 'delete'
  })
}

// 搜索图书
export const searchBooks = (keyword) => {
  return request({
    url: '/api/books/search',
    method: 'get',
    params: { keyword }
  })
}

// 更新图书状态
export const updateBookStatus = (id, status) => {
  return request({
    url: `/api/books/${id}/status`,
    method: 'put',
    params: { status }
  })
}

// 上传图书封面
export const uploadBookCover = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  
  return request({
    url: '/api/upload/book-cover',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
} 