# H5 访客系统

## How to Run

```bash
# 使用 Docker Compose 构建并启动
docker compose up --build -d

# 查看运行状态
docker compose ps

# 查看日志
docker compose logs -f frontend-admin

# 停止服务
docker compose down
```

访问地址：http://localhost:8081

## Services

| 服务名称 | 端口 | 说明 |
|---------|------|------|
| frontend-admin | 8081 | H5 访客系统前端 |

## 测试账号

| 手机号 | 验证码 |
|--------|--------|
| 任意手机号 | 123456 |

> ⚠️ **演示模式**：本项目所有 API 均使用 Mock 实现，无需后端服务即可运行。任意手机号 + 验证码 `123456` 即可登录。

## 题目内容

我想要做一个H5得访客系统，里面包含两个页面，一个是登录页面包含手机号+验证码+人机校验登录页面；另外一个是访客页面：里面包含访客日期与二维码展示，二维码可以刷新。帮我基于vue搭建一个系统注意H5页面得兼容处理

## 项目介绍

基于 Vue3 + Vite + TypeScript 构建的 H5 访客系统，采用移动端优先的响应式设计。

### 技术栈

- Vue 3.4 + Composition API
- Vite 5
- TypeScript
- Vue Router 4
- Pinia
- Vant 4 (移动端组件库)
- SCSS + PostCSS (px to viewport)
- qrcode.vue

### 项目结构

```
├── docker-compose.yml          # Docker Compose 配置
├── .gitignore                  # Git 忽略文件
├── README.md                   # 项目说明
└── frontend-admin/             # 前端项目
    ├── Dockerfile              # Docker 构建文件 (支持 ARM/X86)
    ├── nginx.conf              # Nginx 配置
    ├── package.json            # 项目依赖
    ├── vite.config.ts          # Vite 配置
    ├── tsconfig.json           # TypeScript 配置
    ├── index.html              # 入口 HTML
    ├── public/                 # 静态资源
    │   └── favicon.svg
    └── src/
        ├── App.vue             # 根组件
        ├── main.ts             # 入口文件
        ├── vite-env.d.ts       # Vite 类型声明
        ├── api/                # API 接口
        │   ├── auth.ts         # 认证接口
        │   └── visitor.ts      # 访客接口
        ├── assets/
        │   └── styles/         # 全局样式
        │       ├── global.scss     # 全局样式
        │       └── variables.scss  # 设计变量
        ├── components/         # 公共组件
        │   ├── PageHeader.vue      # 页面头部
        │   └── SliderCaptcha.vue   # 滑块验证码
        ├── composables/        # 组合式函数
        │   └── useCountdown.ts     # 倒计时
        ├── router/             # 路由配置
        │   └── index.ts
        ├── stores/             # Pinia 状态管理
        │   └── user.ts         # 用户状态
        ├── types/              # TypeScript 类型
        │   └── index.ts
        ├── utils/              # 工具函数
        │   ├── toast.ts        # Toast 封装
        │   └── validators.ts   # 表单验证
        └── views/              # 页面组件
            ├── login/
            │   └── LoginPage.vue   # 登录页
            └── visitor/
                └── VisitorPage.vue # 访客页
```

### 设计规范

- **颜色系统**: 蓝色主色调 (#2E86DE)，避免紫色作为主背景
- **间距系统**: 基于 8px 基准 (4/8/16/24/32px)
- **字体层级**: H1(28px) / H2(24px) / H3(20px) / Body(16px) / Small(12px)
- **视觉分层**: 通过背景色、卡片阴影、边框区分功能区
- **交互反馈**: 按钮 Hover/Active 效果、Loading 状态、Toast 提示

### 功能特性

- ✅ 移动端适配 (viewport 单位)
- ✅ 滑块人机验证
- ✅ 二维码生成与刷新
- ✅ 统一的视觉设计规范
- ✅ 完整的交互反馈
- ✅ Docker 容器化部署（支持 ARM/X86）
