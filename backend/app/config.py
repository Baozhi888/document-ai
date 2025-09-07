import os
from pathlib import Path
from pydantic import BaseSettings

class Settings(BaseSettings):
    # OpenAI 配置
    openai_api_key: str
    openai_base_url: str = "https://api.openai.com/v1"
    openai_model: str = "gpt-3.5-turbo"
    
    # 数据库配置
    chroma_db_path: str = "./chroma_db"
    
    # 文件上传配置
    upload_dir: str = "./uploads"
    max_file_size: int = 50 * 1024 * 1024  # 50MB
    
    # 文本处理配置
    chunk_size: int = 1000
    chunk_overlap: int = 200
    max_chunks_per_doc: int = 100
    
    # API 配置
    cors_origins: list = ["http://localhost:3000"]
    
    class Config:
        env_file = ".env"
        case_sensitive = False

    def __init__(self, **kwargs):
        super().__init__(**kwargs)
        # 确保目录存在
        Path(self.chroma_db_path).mkdir(exist_ok=True)
        Path(self.upload_dir).mkdir(exist_ok=True)

settings = Settings()
