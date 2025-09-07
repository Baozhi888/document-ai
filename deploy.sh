#!/bin/bash

echo "🐳 Document AI Docker 部署脚本"

# 检查Docker和Docker Compose
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose 未安装，请先安装 Docker Compose"
    exit 1
fi

# 检查环境变量文件
if [ ! -f ".env" ]; then
    if [ -f ".env.docker" ]; then
        echo "📋 复制环境变量模板..."
        cp .env.docker .env
        echo "⚠️  请编辑 .env 文件，设置你的 OpenAI API Key"
        echo "   nano .env"
        read -p "按回车键继续..."
    else
        echo "❌ 环境变量文件不存在，请创建 .env 文件"
        exit 1
    fi
fi

# 创建数据目录
echo "📁 创建数据目录..."
mkdir -p data/{chroma_data,uploads,logs,cache}

# 构建和启动服务
echo "🔨 构建Docker镜像..."
docker-compose build

echo "🚀 启动服务..."
docker-compose up -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose ps

# 显示访问信息
echo ""
echo "✅ 部署完成！"
echo ""
echo "📱 访问地址："
echo "   前端: http://localhost"
echo "   API:  http://localhost/api"
echo "   后端直接访问: http://localhost:8000"
echo "   Chroma DB: http://localhost:8001"
echo ""
echo "📋 管理命令："
echo "   查看日志: docker-compose logs -f"
echo "   停止服务: docker-compose down"
echo "   重启服务: docker-compose restart"
echo "   更新服务: docker-compose pull && docker-compose up -d"
echo ""
echo "🔧 故障排除："
echo "   如果服务无法访问，请检查防火墙设置"
echo "   如果API调用失败，请检查 .env 文件中的 OpenAI API Key"
