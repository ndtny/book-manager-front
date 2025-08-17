// 路由配置
export const routes = [
  {
    path: '/',
    redirect: '/auth/login'
  },
  // 认证相关路由
  {
    path: '/auth',
    name: 'Auth',
    redirect: '/auth/login',
    children: [
      {
        path: 'login',
        name: 'Login',
        component: () => import('../views/Login.vue'),
        meta: { requiresAuth: false }
      },
      {
        path: 'register',
        name: 'Register',
        component: () => import('../views/Register.vue'),
        meta: { requiresAuth: false }
      }
    ]
  },
  // 主面板
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue'),
    meta: { requiresAuth: true },
    redirect: '/dashboard/user/profile',
    children: [
      // 图书管理相关路由
      {
        path: 'book/list',
        name: 'BookList',
        component: () => import('../views/book/BookList.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'book/detail/:id',
        name: 'BookDetail',
        component: () => import('../views/book/BookDetail.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'book/add',
        name: 'BookAdd',
        component: () => import('../views/book/BookForm.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'book/edit/:id',
        name: 'BookEdit',
        component: () => import('../views/book/BookForm.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      // 借阅管理相关路由
      {
        path: 'borrow/management',
        name: 'BorrowManagement',
        component: () => import('../views/borrow/BorrowManagement.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'borrow/overdue',
        name: 'BorrowOverdue',
        component: () => import('../views/borrow/BorrowOverdue.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      // 库存管理相关路由
      {
        path: 'inventory/management',
        name: 'InventoryManagement',
        component: () => import('../views/inventory/InventoryManagement.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'inventory/records',
        name: 'InventoryRecords',
        component: () => import('../views/inventory/InventoryRecords.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'inventory/warnings',
        name: 'InventoryWarnings',
        component: () => import('../views/inventory/InventoryWarnings.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      // 统计分析相关路由
      {
        path: 'statistics/borrow',
        name: 'BorrowStatistics',
        component: () => import('../views/statistics/BorrowStatistics.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      {
        path: 'statistics/inventory',
        name: 'InventoryStatistics',
        component: () => import('../views/statistics/InventoryStatistics.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      },
      // 用户管理相关路由
      {
        path: 'user/profile',
        name: 'Profile',
        component: () => import('../views/user/Profile.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'user/management',
        name: 'UserManagement',
        component: () => import('../views/user/UserManagement.vue'),
        meta: { requiresAuth: true, requiresAdmin: true }
      }
    ]
  }
]

// 路由名称映射
export const routeNameMap = {
  // 认证相关
  'Login': '/auth/login',
  'Register': '/auth/register',
  
  // 图书管理
  'BookList': '/dashboard/book/list',
  'BookDetail': '/dashboard/book/detail',
  'BookAdd': '/dashboard/book/add',
  'BookEdit': '/dashboard/book/edit',
  
  // 借阅管理
  'BorrowManagement': '/dashboard/borrow/management',
  'BorrowOverdue': '/dashboard/borrow/overdue',
  
  // 库存管理
  'InventoryManagement': '/dashboard/inventory/management',
  'InventoryRecords': '/dashboard/inventory/records',
  'InventoryWarnings': '/dashboard/inventory/warnings',
  
  // 统计分析
  'BorrowStatistics': '/dashboard/statistics/borrow',
  'InventoryStatistics': '/dashboard/statistics/inventory',
  
  // 用户管理
  'Profile': '/dashboard/user/profile',
  'UserManagement': '/dashboard/user/management'
}

// 页面标题映射
export const pageTitleMap = {
  '/dashboard/user/profile': '个人中心',
  '/dashboard/book/list': '图书管理',
  '/dashboard/book/detail': '图书详情',
  '/dashboard/book/add': '添加图书',
  '/dashboard/book/edit': '编辑图书',
  '/dashboard/borrow/management': '借阅管理',
  '/dashboard/borrow/overdue': '超期管理',
  '/dashboard/user/management': '用户管理',
  '/dashboard/inventory/management': '库存管理',
  '/dashboard/inventory/records': '库存记录',
  '/dashboard/inventory/warnings': '库存预警',
  '/dashboard/statistics/borrow': '借阅统计',
  '/dashboard/statistics/inventory': '库存统计'
}
