from fastapi import FastAPI, File, UploadFile, HTTPException, Depends, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from typing import Optional
import os
from .config import settings
from .services.document_service import DocumentService
from .services.vector_service import VectorService
from .models.schemas import SearchRequest, SummaryRequest
from .middleware.error_handler import ErrorHandlerMiddleware
from .utils.logger import setup_logger

logger = setup_logger()

app = FastAPI(
    title="Document AI API", 
    version="1.0.0",
    description="智能文档处理和搜索系统"
)

# 添加错误处理中间件
app.add_middleware(ErrorHandlerMiddleware)

# CORS 配置
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 依赖注入
def get_document_service():
    return DocumentService()

def get_vector_service():
    return VectorService()

@app.on_event("startup")
async def startup_event():
    logger.info("Document AI API 启动中...")
    logger.info(f"OpenAI Base URL: {settings.openai_base_url}")
    logger.info(f"Chroma DB Path: {settings.chroma_db_path}")

@app.get("/")
async def root():
    return {"message": "Document AI API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "timestamp": "2025-09-07T08:32:27.087+00:00"}

@app.post("/upload/batch")
async def upload_multiple_documents(
    files: list[UploadFile] = File(...),
    folder_name: Optional[str] = Form(None),
    document_service: DocumentService = Depends(get_document_service),
    vector_service: VectorService = Depends(get_vector_service)
):
    """批量上传多个文档"""
    if len(files) > 20:  # 限制单次上传数量
        raise HTTPException(status_code=400, detail="单次最多上传20个文件")
    
    results = []
    errors = []
    
    for file in files:
        try:
            # 检查文件大小
            if file.size and file.size > settings.max_file_size:
                errors.append(f"{file.filename}: 文件过大")
                continue
            
            logger.info(f"批量上传文件: {file.filename}")
            
            # 保存文件
            file_path = await document_service.save_file(file, folder_name)
            
            # 处理文档
            content = document_service.extract_text(file_path)
            
            # 向量化存储
            doc_id = await vector_service.add_document(
                file.filename, content, folder_name
            )
            
            results.append({
                "doc_id": doc_id,
                "filename": file.filename,
                "folder": folder_name,
                "status": "success"
            })
            
        except Exception as e:
            logger.error(f"文件 {file.filename} 处理失败: {e}")
            errors.append(f"{file.filename}: {str(e)}")
    
    return {
        "message": f"批量上传完成，成功 {len(results)} 个，失败 {len(errors)} 个",
        "results": results,
        "errors": errors
    }

@app.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    document_service: DocumentService = Depends(get_document_service),
    vector_service: VectorService = Depends(get_vector_service)
):
    # 文件大小检查
    if file.size and file.size > settings.max_file_size:
        raise HTTPException(status_code=413, detail="文件过大")
    
    logger.info(f"上传文件: {file.filename}")
    
    # 保存文件
    file_path = await document_service.save_file(file)
    
    # 处理文档
    content = document_service.extract_text(file_path)
    
    # 向量化存储
    doc_id = await vector_service.add_document(file.filename, content)
    
    logger.info(f"文档处理完成: {doc_id}")
    
    return {
        "message": "文档上传成功",
        "doc_id": doc_id,
        "filename": file.filename
    }

@app.post("/search")
async def search_documents(
    request: SearchRequest,
    vector_service: VectorService = Depends(get_vector_service)
):
    logger.info(f"搜索查询: {request.query}")
    results = await vector_service.search(request.query, request.limit)
    return {"results": results}

@app.post("/summarize")
async def summarize_document(
    request: SummaryRequest,
    document_service: DocumentService = Depends(get_document_service),
    vector_service: VectorService = Depends(get_vector_service)
):
    logger.info(f"总结文档: {request.doc_id}")
    
    # 从向量数据库获取文档内容
    doc_content = await vector_service.get_document_content(request.doc_id)
    if not doc_content:
        raise HTTPException(status_code=404, detail="文档不存在")
    
    # 生成总结
    summary = await document_service.summarize(doc_content)
    return {"summary": summary, "doc_id": request.doc_id}

@app.get("/folders")
async def list_folders(
    vector_service: VectorService = Depends(get_vector_service)
):
    """获取所有文件夹列表"""
    folders = await vector_service.list_folders()
    return {"folders": folders}

@app.get("/documents/{folder_name}")
async def list_documents_in_folder(
    folder_name: str,
    vector_service: VectorService = Depends(get_vector_service)
):
    """获取指定文件夹中的文档"""
    documents = await vector_service.list_documents_by_folder(folder_name)
    return {"folder": folder_name, "documents": documents}

@app.post("/search/folder/{folder_name}")
async def search_in_folder(
    folder_name: str,
    request: SearchRequest,
    vector_service: VectorService = Depends(get_vector_service)
):
    """在指定文件夹中搜索"""
    # 处理根目录的特殊情况
    search_folder = None if folder_name == "根目录" else folder_name
    
    logger.info(f"在文件夹 '{folder_name}' 中搜索: {request.query}")
    results = await vector_service.search_in_folder(
        request.query, search_folder, request.limit
    )
    return {"results": results, "folder": folder_name}

@app.delete("/documents/{doc_id}")
async def delete_document(
    doc_id: str,
    vector_service: VectorService = Depends(get_vector_service)
):
    """删除文档"""
    success = await vector_service.delete_document(doc_id)
    if success:
        return {"message": "文档删除成功", "doc_id": doc_id}
    else:
        raise HTTPException(status_code=404, detail="文档不存在或删除失败")

@app.delete("/folders/{folder_name}")
async def delete_folder(
    folder_name: str,
    vector_service: VectorService = Depends(get_vector_service)
):
    """删除整个文件夹及其所有文档"""
    count = await vector_service.delete_folder(folder_name)
    return {"message": f"文件夹删除成功，共删除 {count} 个文档", "folder": folder_name}

@app.get("/stats")
async def get_statistics(
    vector_service: VectorService = Depends(get_vector_service)
):
    """获取系统统计信息"""
    stats = await vector_service.get_statistics()
    return {"statistics": stats}

@app.get("/documents/{doc_id}/preview")
async def preview_document(
    doc_id: str,
    vector_service: VectorService = Depends(get_vector_service)
):
    """获取文档预览"""
    preview = await vector_service.get_document_preview(doc_id)
    if not preview:
        raise HTTPException(status_code=404, detail="文档不存在")
    return {"preview": preview}

@app.get("/documents")
async def list_documents(
    vector_service: VectorService = Depends(get_vector_service)
):
    documents = await vector_service.list_documents()
    return {"documents": documents}
