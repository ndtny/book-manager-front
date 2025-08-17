<template>
  <router-view />
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  width: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
    'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow: hidden;
}

#app {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

/* 确保所有页面容器都是全屏的 */
.full-screen-container {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

/* 覆盖Element Plus的默认样式，确保全屏布局 */
.el-container {
  height: 100% !important;
}

.el-aside {
  height: 100vh !important;
}

.el-main {
  height: calc(100vh - 60px) !important;
  overflow-y: auto;
}

.el-header {
  height: 60px !important;
  line-height: 60px !important;
}
</style>
