# 图书管理系统前端

基于 Vue 3 + Element Plus 的图书管理系统前端项目。

## 技术栈

- Vue 3 (Composition API)
- Vue Router 4
- Pinia (状态管理)
- Element Plus (UI组件库)
- Axios (HTTP请求)
- Vite (构建工具)

## 功能模块

1. **用户认证**
   - 用户登录
   - 用户注册
   - 记住密码功能

2. **个人中心**
   - 个人信息展示
   - 个人信息编辑
   - 密码修改

3. **用户管理** (管理员)
   - 用户列表展示
   - 用户搜索筛选
   - 用户状态管理

4. **权限控制**
   - 基于角色的权限控制
   - 路由守卫
   - 动态菜单显示

## 安装依赖

```bash
npm install
```

## 开发环境运行

```bash
npm run dev
```

## 构建生产版本

```bash
npm run build
```

## 预览生产版本

```bash
npm run preview
```

## 项目结构

```
src/
├── api/           # API接口
├── components/    # 公共组件
├── router/        # 路由配置
├── stores/        # 状态管理
├── utils/         # 工具函数
├── views/         # 页面组件
├── App.vue        # 根组件
└── main.js        # 入口文件
```

## 环境配置

前端默认连接后端地址：`http://localhost:8080`

如需修改后端地址，请编辑 `src/utils/request.js` 文件中的 `baseURL` 配置。
