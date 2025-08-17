# NASA气象数据桌面应用 - GitHub Pages部署指南

本文档详细说明如何将NASA气象数据桌面应用部署到GitHub Pages。

## 部署方案概述

本项目已配置为使用GitHub Actions自动构建和部署到GitHub Pages。当代码推送到main分支时，将自动触发部署流程。

## 部署步骤

### 1. 创建GitHub仓库

1. 在GitHub上创建一个新的仓库，建议命名为 `NASA` 或 `nasa-weather-app`
2. 将本地代码推送到GitHub仓库：

```bash
# 初始化Git仓库（如果还没有）
git init

# 添加远程仓库
git remote add origin https://github.com/你的用户名/NASA.git

# 添加所有文件
git add .

# 提交代码
git commit -m "Initial commit: NASA气象数据桌面应用"

# 推送到main分支
git push -u origin main
```

### 2. 配置GitHub Pages

1. 进入GitHub仓库页面
2. 点击 `Settings` 选项卡
3. 在左侧菜单中找到 `Pages`
4. 在 `Source` 部分选择 `GitHub Actions`
5. 保存设置

### 3. 启用GitHub Actions

1. 进入仓库的 `Actions` 选项卡
2. 如果看到工作流被禁用，点击 `Enable workflow`
3. 推送代码后，GitHub Actions将自动运行部署流程

### 4. 访问部署的应用

部署完成后，应用将可以通过以下URL访问：
```
https://你的用户名.github.io/NASA/
```

## 配置文件说明

### GitHub Actions工作流 (`.github/workflows/deploy.yml`)

- **触发条件**: 推送到main分支或创建Pull Request
- **构建环境**: Ubuntu最新版本，Node.js 18
- **构建步骤**: 安装依赖 → 构建项目 → 部署到GitHub Pages
- **权限**: 自动配置Pages写入权限

### Vite配置修改 (`vite.config.ts`)

```typescript
base: process.env.NODE_ENV === 'production' ? '/NASA/' : '/'
```

- **开发环境**: 使用根路径 `/`
- **生产环境**: 使用 `/NASA/` 作为base路径，匹配GitHub Pages的URL结构

### 部署脚本 (`package.json`)

```json
{
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist",
    "deploy:github": "npm run build && gh-pages -d dist"
  }
}
```

## 手动部署（可选）

如果需要手动部署，可以使用以下命令：

```bash
# 安装gh-pages工具（如果还没有）
npm install -g gh-pages

# 构建并部署
npm run deploy:github
```

## 故障排除

### 常见问题

1. **部署失败**
   - 检查GitHub Actions日志
   - 确保仓库名称与vite.config.ts中的base路径匹配
   - 验证GitHub Pages设置是否正确

2. **页面无法访问**
   - 确认GitHub Pages已启用
   - 检查URL是否正确（包含仓库名称）
   - 等待几分钟让部署生效

3. **资源加载失败**
   - 检查base路径配置
   - 确保所有资源路径都是相对路径

### 调试步骤

1. 查看GitHub Actions运行日志
2. 检查构建输出的dist目录
3. 验证GitHub Pages设置
4. 测试本地构建：`npm run build && npm run preview`

## 更新部署

每次推送代码到main分支时，GitHub Actions会自动重新构建和部署应用。无需手动操作。

## 注意事项

1. **仓库名称**: 确保GitHub仓库名称与vite.config.ts中的base路径一致
2. **分支名称**: 默认使用main分支，如需更改请修改workflow文件
3. **构建时间**: 首次部署可能需要几分钟时间
4. **缓存**: GitHub Pages可能有缓存，更新后可能需要强制刷新浏览器

## 技术栈

- **前端框架**: React + TypeScript
- **构建工具**: Vite
- **UI库**: Ant Design + Tailwind CSS
- **部署平台**: GitHub Pages
- **CI/CD**: GitHub Actions

---

部署完成后，用户可以通过浏览器访问NASA气象数据处理应用，享受便捷的Web界面体验。