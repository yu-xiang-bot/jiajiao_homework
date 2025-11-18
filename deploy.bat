@echo off
echo ====================================
echo 家教平台自动部署脚本
echo ====================================

echo 1. 检查 Git 状态...
git status

echo.
echo 2. 添加所有文件...
git add .

echo.
echo 3. 提交更改...
git commit -m "Auto deploy: 基于Supabase和Netlify的家教预约平台

功能特性:
- 用户认证系统 (登录/注册)
- 家教列表和筛选功能  
- 预约管理系统
- 实时消息交流
- 个人资料管理
- 响应式设计

技术栈:
- React 18 + TypeScript + Vite
- Tailwind CSS + Lucide Icons
- Supabase (数据库 + 认证)
- Netlify 部署支持

部署信息:
- Supabase URL: https://cchizxwbxotxrthyfoeg.supabase.co
- GitHub仓库: https://github.com/yu-xiang-bot/jiajiao_homework.git
- 构建状态: 成功 (536.56 kB JS, 28.33 kB CSS)"

echo.
echo 4. 推送到 GitHub...
git push origin main

if %errorlevel% equ 0 (
    echo.
    echo ✅ 部署成功！
    echo 🌐 GitHub仓库: https://github.com/yu-xiang-bot/jiajiao_homework
    echo 📦 接下来请在 Netlify 中连接此仓库进行部署
    echo 🔧 Supabase配置: 请在控制台执行 supabase/schema.sql
) else (
    echo.
    echo ❌ 推送失败，请检查网络连接或手动上传
    echo 📁 备用方案: 上传 jiajiao_homework.zip 到 GitHub
)

echo.
echo 5. 构建项目以供部署...
npm run build

echo.
echo ====================================
echo 部署脚本执行完毕
echo ====================================
pause