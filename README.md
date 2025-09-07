# 文档智能体 - Document AI

一个功能完整的智能文档处理系统，支持文档上传、向量搜索、AI总结和文件夹管理。

## ✨ 核心功能

- 📄 **多格式文档支持** - PDF、Word、TXT、Markdown
- 🔍 **智能语义搜索** - 基于向量数据库的语义搜索
- 🤖 **AI文档总结** - 使用大语言模型生成文档摘要
- 📁 **文件夹管理** - 按项目或主题组织文档
- ⚡ **批量处理** - 一次上传多个文档
- 📊 **统计分析** - 文档数量、类型分布等统计
- 🗑️ **删除管理** - 支持文档和文件夹删除
- 🔄 **去重检查** - 自动检测重复文档

## 🏗️ 技术架构

### 后端技术栈
- **FastAPI** - 高性能Python Web框架
- **LangChain** - 大语言模型应用框架
- **Chroma** - 向量数据库
- **OpenAI API** - 文本嵌入和生成
- **Pydantic** - 数据验证和设置管理

### 前端技术栈
- **Next.js 14** - React全栈框架
- **TypeScript** - 类型安全的JavaScript
- **Tailwind CSS** - 实用优先的CSS框架
- **Lucide React** - 现代图标库

### 部署技术
- **Docker** - 容器化部署
- **Docker Compose** - 多容器编排
- **Nginx** - 反向代理和负载均衡

## 🚀 快速开始

### 方式一：Docker 部署（推荐）

1. **克隆项目**
```bash
git clone <repository-url>
cd document-ai
```

2. **配置环境变量**
```bash
cp .env.docker .env
nano .env  # 编辑并设置你的 OpenAI API Key
```

3. **一键部署**
```bash
./deploy.sh
```

4. **访问应用**
- 前端：http://localhost
- API文档：http://localhost/api/docs
- 后端直接访问：http://localhost:8000
- Chroma数据库：http://localhost:8001

### 方式二：本地开发

1. **后端启动**
```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# 编辑 .env 文件设置 OpenAI API Key
uvicorn app.main:app --reload --port 8000
```

2. **前端启动**
```bash
cd frontend
npm install
npm run dev
```

3. **访问应用**
- 前端：http://localhost:3000
- 后端：http://localhost:8000

## 📋 环境变量配置

### 必需配置
```bash
OPENAI_API_KEY=your_openai_api_key_here
```

### 可选配置
```bash
# OpenAI配置
OPENAI_BASE_URL=https://api.openai.com/v1  # 自定义API端点
OPENAI_MODEL=gpt-3.5-turbo                 # 使用的模型

# 文件配置
MAX_FILE_SIZE=52428800                     # 最大文件大小(50MB)
CHUNK_SIZE=1000                            # 文档分块大小
CHUNK_OVERLAP=200                          # 分块重叠大小

# 数据库配置
CHROMA_DB_PATH=./chroma_db                 # 向量数据库路径
UPLOAD_DIR=./uploads                       # 文件上传目录
```

## 🐳 Docker 部署详解

### 生产环境部署
```bash
# 启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

### 开发环境部署
```bash
# 使用开发配置启动
docker-compose -f docker-compose.dev.yml up -d

# 支持热重载的开发模式
```

### 服务架构
```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Nginx     │    │  Frontend   │    │   Backend   │
│   :80       │───▶│   :3000     │───▶│   :8000     │
└─────────────┘    └─────────────┘    └─────────────┘
                                              │
                                              ▼
                                    ┌─────────────┐
                                    │   Chroma    │
                                    │   :8001     │
                                    └─────────────┘
```

## 📖 API 文档

### 核心端点

| 端点 | 方法 | 描述 |
|------|------|------|
| `/upload` | POST | 单文档上传 |
| `/upload/batch` | POST | 批量文档上传 |
| `/search` | POST | 全局搜索 |
| `/search/folder/{folder}` | POST | 文件夹内搜索 |
| `/summarize` | POST | 文档总结 |
| `/documents` | GET | 获取所有文档 |
| `/documents/{doc_id}` | DELETE | 删除文档 |
| `/folders` | GET | 获取文件夹列表 |
| `/folders/{folder}` | DELETE | 删除文件夹 |
| `/stats` | GET | 系统统计 |

### 请求示例

**上传文档**
```bash
curl -X POST "http://localhost:8000/upload" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@document.pdf"
```

**搜索文档**
```bash
curl -X POST "http://localhost:8000/search" \
  -H "Content-Type: application/json" \
  -d '{"query": "人工智能", "limit": 5}'
```

**生成总结**
```bash
curl -X POST "http://localhost:8000/summarize" \
  -H "Content-Type: application/json" \
  -d '{"doc_id": "document-id-here"}'
```

## 📁 项目结构

```
document-ai/
├── backend/                 # 后端API服务
│   ├── app/
│   │   ├── main.py         # FastAPI应用入口
│   │   ├── config.py       # 配置管理
│   │   ├── models/         # 数据模型
│   │   ├── services/       # 业务逻辑
│   │   ├── middleware/     # 中间件
│   │   └── utils/          # 工具函数
│   ├── requirements.txt    # Python依赖
│   └── Dockerfile         # 后端容器配置
├── frontend/               # 前端Web应用
│   ├── src/
│   │   ├── app/           # Next.js应用页面
│   │   ├── components/    # React组件
│   │   └── utils/         # 工具函数
│   ├── package.json       # Node.js依赖
│   └── Dockerfile        # 前端容器配置
├── nginx/                 # Nginx配置
├── data/                  # 数据持久化目录
│   ├── uploads/          # 上传文件
│   ├── chroma_data/      # 向量数据库
│   ├── logs/             # 日志文件
│   └── cache/            # 缓存文件
├── docker-compose.yml     # 生产环境编排
├── docker-compose.dev.yml # 开发环境编排
├── deploy.sh             # 一键部署脚本
└── README.md             # 项目文档
```

## 🔧 配置说明

### 支持的文件格式
- **PDF** - 便携式文档格式
- **Word** - .docx, .doc 格式
- **文本** - .txt 纯文本文件
- **Markdown** - .md 标记语言文件

### 系统限制
- 单文件最大：50MB
- 批量上传：最多20个文件
- 文档分块：最多100个块
- 并发处理：支持多用户同时使用

### 性能优化
- 文档内容缓存
- 向量搜索优化
- 异步文件处理
- 数据库连接池

## 🛠️ 开发指南

### 添加新功能
1. 后端：在 `backend/app/` 下添加相应模块
2. 前端：在 `frontend/src/components/` 下添加组件
3. API：更新 `main.py` 中的路由定义

### 自定义配置
- 修改 `backend/app/config.py` 调整系统参数
- 修改 `docker-compose.yml` 调整容器配置
- 修改 `nginx/nginx.conf` 调整代理设置

### 扩展向量数据库
系统使用Chroma作为向量数据库，支持：
- 本地文件存储
- 分布式部署
- 自定义嵌入模型

## 🔒 安全考虑

- 文件类型验证
- 文件大小限制
- 输入数据验证
- 错误信息脱敏
- 容器安全配置

## 📊 监控和日志

### 日志位置
- 应用日志：`data/logs/app.log`
- 容器日志：`docker-compose logs`

### 健康检查
- 后端：`/health` 端点
- 前端：容器健康检查
- 数据库：Chroma心跳检测

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支
3. 提交更改
4. 推送到分支
5. 创建 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🆘 故障排除

### 常见问题

**Q: 容器启动失败**
A: 检查端口占用，确保8000、3000、8001端口可用

**Q: API调用失败**
A: 检查 `.env` 文件中的 `OPENAI_API_KEY` 是否正确设置

**Q: 文档上传失败**
A: 检查文件格式和大小是否符合要求

**Q: 搜索结果为空**
A: 确保已上传文档并等待向量化完成

### 获取帮助
- 查看日志：`docker-compose logs -f`
- 检查服务状态：`docker-compose ps`
- 重启服务：`docker-compose restart`

---

**Document AI** - 让文档管理更智能 🚀
