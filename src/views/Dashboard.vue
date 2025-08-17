<template>
  <div class="dashboard-container full-screen-container">
    <!-- 侧边栏 -->
    <el-aside width="280px" class="sidebar">
      <div class="logo">
        <h2>图书管理系统</h2>
      </div>
      
      <el-menu
        :default-active="$route.path"
        class="sidebar-menu"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
        router
      >
        <el-menu-item index="/dashboard/user/profile" class="menu-item">
          <el-icon><User /></el-icon>
          <span class="menu-text">个人中心</span>
        </el-menu-item>
        
        <el-menu-item index="/dashboard/user/management" class="menu-item">
          <el-icon><UserFilled /></el-icon>
          <span class="menu-text">用户管理</span>
        </el-menu-item>
        
        <el-menu-item index="/dashboard/borrow/management" class="menu-item">
          <el-icon><Setting /></el-icon>
          <span class="menu-text">借阅管理</span>
        </el-menu-item>
        
        <el-menu-item index="/dashboard/statistics/borrow" class="menu-item">
          <el-icon><TrendCharts /></el-icon>
          <span class="menu-text">借阅统计</span>
        </el-menu-item>
        
        <el-menu-item index="/dashboard/borrow/overdue" class="menu-item">
          <el-icon><Warning /></el-icon>
          <span class="menu-text">超期管理</span>
        </el-menu-item>
        
        <el-menu-item index="/dashboard/inventory/management" class="menu-item">
          <el-icon><Box /></el-icon>
          <span class="menu-text">库存管理</span>
        </el-menu-item>
        
        <el-menu-item index="/dashboard/inventory/records" class="menu-item">
          <el-icon><List /></el-icon>
          <span class="menu-text">库存记录</span>
        </el-menu-item>
        
        <el-menu-item index="/dashboard/statistics/inventory" class="menu-item">
          <el-icon><TrendCharts /></el-icon>
          <span class="menu-text">库存统计</span>
        </el-menu-item>
        
        <el-menu-item index="/dashboard/inventory/warnings" class="menu-item">
          <el-icon><Warning /></el-icon>
          <span class="menu-text">库存预警</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    
    <!-- 主内容区域 -->
    <el-container class="main-container">
      <!-- 顶部导航 -->
      <el-header class="header">
        <div class="header-left">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item>首页</el-breadcrumb-item>
            <el-breadcrumb-item>{{ currentPageTitle }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <el-avatar :size="32" :src="userStore.user?.avatar">
                {{ userStore.user?.realName?.charAt(0) || userStore.user?.username?.charAt(0) }}
              </el-avatar>
              <span class="username">{{ userStore.user?.realName || userStore.user?.username }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">个人中心</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      
      <!-- 内容区域 -->
      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { User, UserFilled, ArrowDown, Reading, Document, List, Setting, Warning, TrendCharts, Box } from '@element-plus/icons-vue'
import { useUserStore } from '../stores/user'
import { pageTitleMap } from '../router/routes'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 当前页面标题
const currentPageTitle = computed(() => {
  return pageTitleMap[route.path] || '首页'
})

// 处理下拉菜单命令
const handleCommand = async (command) => {
  if (command === 'profile') {
    router.push('/dashboard/user/profile')
  } else if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      await userStore.logoutUser()
      router.push('/auth/login')
    } catch (error) {
      // 用户取消操作
    }
  }
}
</script>

<style scoped>
.dashboard-container {
  height: 100vh;
  width: 100vw;
  display: flex;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.sidebar {
  background-color: #304156;
  color: white;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
}

.logo {
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #2b2f3a;
  border-bottom: 1px solid #1f2d3d;
}

.logo h2 {
  color: white;
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: 1px;
}

.sidebar-menu {
  border: none;
  padding: 20px 0;
}

.menu-item {
  margin: 8px 16px;
  border-radius: 8px;
  height: 50px;
  line-height: 50px;
  transition: all 0.3s ease;
}

.menu-item:hover {
  background-color: #3a4a5c !important;
  transform: translateX(4px);
}

.menu-item.is-active {
  background-color: #409EFF !important;
  color: white !important;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
}

.menu-text {
  font-size: 15px;
  font-weight: 500;
  margin-left: 12px;
  letter-spacing: 0.5px;
}

.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.header {
  background-color: white;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
}

.header-left {
  display: flex;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 8px 12px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.user-info:hover {
  background-color: #f5f5f5;
}

.username {
  margin: 0 8px;
  color: #333;
}

.main-content {
  background-color: #f0f2f5;
  padding: 20px;
  overflow-y: auto;
  height: calc(100vh - 60px);
  width: 100%;
}
</style> 