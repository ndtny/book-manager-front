# 图书管理系统前端路由结构

## 概述

本项目采用二级目录结构的路由管理方式，将相关功能模块分组管理，提高代码的可维护性和可读性。

## 路由结构

### 1. 认证相关路由 (`/auth`)
- `/auth/login` - 用户登录
- `/auth/register` - 用户注册

### 2. 主面板 (`/dashboard`)
- `/dashboard` - 主面板（重定向到图书列表）

### 3. 图书管理 (`/book`)
- `/book/list` - 图书列表
- `/book/detail/:id` - 图书详情
- `/book/add` - 添加图书（管理员）
- `/book/edit/:id` - 编辑图书（管理员）

### 4. 借阅管理 (`/borrow`)
- `/borrow/list` - 借阅列表
- `/borrow/apply/:id` - 申请借阅
- `/borrow/records` - 借阅记录
- `/borrow/management` - 借阅管理（管理员）
- `/borrow/overdue` - 超期管理（管理员）

### 5. 库存管理 (`/inventory`)
- `/inventory/management` - 库存管理（管理员）
- `/inventory/records` - 库存记录（管理员）
- `/inventory/warnings` - 库存预警（管理员）

### 6. 统计分析 (`/statistics`)
- `/statistics/borrow` - 借阅统计（管理员）
- `/statistics/inventory` - 库存统计（管理员）

### 7. 用户管理 (`/user`)
- `/user/profile` - 个人中心
- `/user/management` - 用户管理（管理员）

## 文件结构

```
src/
├── router/
│   ├── index.js          # 主路由文件
│   └── routes.js         # 路由配置文件
└── views/
    ├── Login.vue         # 登录页面
    ├── Register.vue      # 注册页面
    ├── Dashboard.vue     # 主面板
    ├── book/             # 图书管理相关页面
    │   ├── BookList.vue
    │   ├── BookDetail.vue
    │   └── BookForm.vue
    ├── borrow/           # 借阅管理相关页面
    │   ├── BorrowList.vue
    │   ├── BorrowApply.vue
    │   ├── BorrowRecords.vue
    │   ├── BorrowManagement.vue
    │   └── BorrowOverdue.vue
    ├── inventory/        # 库存管理相关页面
    │   ├── InventoryManagement.vue
    │   ├── InventoryRecords.vue
    │   └── InventoryWarnings.vue
    ├── statistics/       # 统计分析相关页面
    │   ├── BorrowStatistics.vue
    │   └── InventoryStatistics.vue
    └── user/             # 用户管理相关页面
        ├── Profile.vue
        └── UserManagement.vue
```

## 路由配置说明

### 路由元信息 (meta)
- `requiresAuth: true` - 需要登录才能访问
- `requiresAdmin: true` - 需要管理员权限才能访问

### 路由守卫
- 未登录用户访问需要认证的页面时，重定向到登录页面
- 非管理员用户访问需要管理员权限的页面时，重定向到个人中心
- 已登录用户访问登录/注册页面时，重定向到主面板

## 使用方式

### 在组件中导航
```javascript
// 使用路由名称
router.push({ name: 'BookList' })

// 使用路径
router.push('/book/list')

// 带参数
router.push(`/book/detail/${bookId}`)
```

### 获取页面标题
```javascript
import { pageTitleMap } from '../router/routes'

const title = pageTitleMap[route.path] || '首页'
```

## 优势

1. **模块化管理** - 相关功能的路由集中管理
2. **清晰的URL结构** - 二级目录结构便于理解和记忆
3. **权限控制** - 通过meta信息控制页面访问权限
4. **易于维护** - 路由配置分离，便于修改和扩展
5. **SEO友好** - 清晰的URL结构有利于搜索引擎优化
