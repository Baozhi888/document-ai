import os
import uuid
from pathlib import Path
from fastapi import UploadFile, HTTPException
import PyPDF2
from docx import Document
from langchain.llms import OpenAI
from langchain.chains.summarize import load_summarize_chain
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.schema import Document as LangChainDocument
from ..config import settings
from ..utils.logger import setup_logger

logger = setup_logger()

class DocumentService:
    def __init__(self):
        self.upload_dir = Path(settings.upload_dir)
        self.upload_dir.mkdir(exist_ok=True)
        
        # 配置 OpenAI 客户端
        openai_kwargs = {
            "temperature": 0.3,
            "openai_api_key": settings.openai_api_key,
            "model_name": settings.openai_model
        }
        
        # 如果设置了自定义 base_url，则添加到配置中
        if settings.openai_base_url != "https://api.openai.com/v1":
            openai_kwargs["openai_api_base"] = settings.openai_base_url
            
        self.llm = OpenAI(**openai_kwargs)
        
    async def save_file(self, file: UploadFile, folder_name: str = None) -> str:
        """保存上传的文件"""
        if not file.filename:
            raise HTTPException(status_code=400, detail="文件名不能为空")
            
        file_id = str(uuid.uuid4())
        file_extension = Path(file.filename).suffix.lower()
        
        # 检查文件类型
        allowed_extensions = {'.pdf', '.docx', '.doc', '.txt', '.md'}
        if file_extension not in allowed_extensions:
            raise HTTPException(
                status_code=400, 
                detail=f"不支持的文件格式: {file_extension}"
            )
        
        # 创建文件夹结构
        if folder_name:
            # 清理文件夹名称，移除特殊字符
            clean_folder = "".join(c for c in folder_name if c.isalnum() or c in (' ', '-', '_')).strip()
            folder_path = self.upload_dir / clean_folder
            folder_path.mkdir(exist_ok=True)
            file_path = folder_path / f"{file_id}{file_extension}"
        else:
            file_path = self.upload_dir / f"{file_id}{file_extension}"
        
        try:
            with open(file_path, "wb") as buffer:
                content = await file.read()
                buffer.write(content)
            logger.info(f"文件保存成功: {file_path}")
        except Exception as e:
            logger.error(f"文件保存失败: {e}")
            raise HTTPException(status_code=500, detail="文件保存失败")
            
        return str(file_path)
    
    def extract_text(self, file_path: str) -> str:
        """从文件中提取文本"""
        file_path = Path(file_path)
        
        try:
            if file_path.suffix.lower() == '.pdf':
                return self._extract_pdf_text(file_path)
            elif file_path.suffix.lower() in ['.docx', '.doc']:
                return self._extract_docx_text(file_path)
            elif file_path.suffix.lower() in ['.txt', '.md']:
                return self._extract_txt_text(file_path)
            else:
                raise ValueError(f"不支持的文件格式: {file_path.suffix}")
        except Exception as e:
            logger.error(f"文本提取失败: {e}")
            raise HTTPException(status_code=500, detail=f"文本提取失败: {str(e)}")
    
    def _extract_pdf_text(self, file_path: Path) -> str:
        """提取PDF文本"""
        text = ""
        try:
            with open(file_path, 'rb') as file:
                pdf_reader = PyPDF2.PdfReader(file)
                for page in pdf_reader.pages:
                    text += page.extract_text() + "\n"
        except Exception as e:
            raise ValueError(f"PDF解析失败: {str(e)}")
        
        if not text.strip():
            raise ValueError("PDF文件为空或无法提取文本")
        return text
    
    def _extract_docx_text(self, file_path: Path) -> str:
        """提取Word文档文本"""
        try:
            doc = Document(file_path)
            text = ""
            for paragraph in doc.paragraphs:
                text += paragraph.text + "\n"
        except Exception as e:
            raise ValueError(f"Word文档解析失败: {str(e)}")
        
        if not text.strip():
            raise ValueError("Word文档为空")
        return text
    
    def _extract_txt_text(self, file_path: Path) -> str:
        """提取纯文本"""
        try:
            with open(file_path, 'r', encoding='utf-8') as file:
                text = file.read()
        except UnicodeDecodeError:
            try:
                with open(file_path, 'r', encoding='gbk') as file:
                    text = file.read()
            except Exception as e:
                raise ValueError(f"文本文件编码错误: {str(e)}")
        except Exception as e:
            raise ValueError(f"文本文件读取失败: {str(e)}")
        
        if not text.strip():
            raise ValueError("文本文件为空")
        return text
    
    async def summarize(self, content: str) -> str:
        """生成文档总结"""
        try:
            text_splitter = RecursiveCharacterTextSplitter(
                chunk_size=settings.chunk_size,
                chunk_overlap=settings.chunk_overlap
            )
            
            texts = text_splitter.split_text(content)
            
            # 限制文档块数量
            if len(texts) > settings.max_chunks_per_doc:
                texts = texts[:settings.max_chunks_per_doc]
                logger.warning(f"文档过长，仅处理前 {settings.max_chunks_per_doc} 个块")
            
            docs = [LangChainDocument(page_content=text) for text in texts]
            
            chain = load_summarize_chain(self.llm, chain_type="map_reduce")
            summary = chain.run(docs)
            
            return summary
        except Exception as e:
            logger.error(f"文档总结失败: {e}")
            raise HTTPException(status_code=500, detail=f"文档总结失败: {str(e)}")
