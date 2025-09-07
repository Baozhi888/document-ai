import uuid
from datetime import datetime
import chromadb
from langchain.embeddings import OpenAIEmbeddings
from langchain.text_splitter import RecursiveCharacterTextSplitter
from ..config import settings
from ..utils.logger import setup_logger

logger = setup_logger()

class VectorService:
    def __init__(self):
        # 配置 OpenAI Embeddings
        embeddings_kwargs = {
            "openai_api_key": settings.openai_api_key
        }
        
        # 如果设置了自定义 base_url，则添加到配置中
        if settings.openai_base_url != "https://api.openai.com/v1":
            embeddings_kwargs["openai_api_base"] = settings.openai_base_url
            
        self.embeddings = OpenAIEmbeddings(**embeddings_kwargs)
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=settings.chunk_size,
            chunk_overlap=settings.chunk_overlap
        )
        
        # 初始化 Chroma 客户端
        try:
            self.client = chromadb.PersistentClient(path=settings.chroma_db_path)
            self.collection = self.client.get_or_create_collection("documents")
            logger.info(f"Chroma 数据库初始化成功: {settings.chroma_db_path}")
        except Exception as e:
            logger.error(f"Chroma 数据库初始化失败: {e}")
            raise
        
    async def check_duplicate(self, filename: str, folder_name: str = None) -> bool:
        """检查文档是否已存在"""
        try:
            where_condition = {"filename": filename}
            if folder_name:
                where_condition["folder"] = folder_name
            
            results = self.collection.get(
                where=where_condition,
                limit=1
            )
            
            return len(results["ids"]) > 0
        except Exception as e:
            logger.error(f"检查重复文档失败: {e}")
            return False
    
    async def add_document(self, filename: str, content: str, folder_name: str = None) -> str:
        """添加文档到向量数据库"""
        doc_id = str(uuid.uuid4())
        
        # 分割文本
        chunks = self.text_splitter.split_text(content)
        
        # 生成嵌入向量并存储
        for i, chunk in enumerate(chunks):
            chunk_id = f"{doc_id}_{i}"
            
            # 获取嵌入向量
            embedding = self.embeddings.embed_query(chunk)
            
            # 准备元数据
            metadata = {
                "doc_id": doc_id,
                "filename": filename,
                "chunk_index": i,
                "created_at": datetime.now().isoformat()
            }
            
            # 添加文件夹信息
            if folder_name:
                metadata["folder"] = folder_name
            
            # 存储到 Chroma
            self.collection.add(
                embeddings=[embedding],
                documents=[chunk],
                metadatas=[metadata],
                ids=[chunk_id]
            )
        
        logger.info(f"文档向量化完成: {doc_id}, 文件夹: {folder_name or '根目录'}")
        return doc_id
    
    async def search(self, query: str, limit: int = 5) -> list:
        """搜索相关文档（全局搜索）"""
        return await self.search_in_folder(query, None, limit)
    
    async def get_document_content(self, doc_id: str) -> str:
        """获取文档的完整内容"""
        try:
            # 获取该文档的所有块
            results = self.collection.get(
                where={"doc_id": doc_id},
                include=["documents", "metadatas"]
            )
            
            if not results["documents"]:
                return ""
            
            # 按块索引排序并合并内容
            chunks = []
            for i, doc in enumerate(results["documents"]):
                chunk_index = results["metadatas"][i].get("chunk_index", 0)
                chunks.append((chunk_index, doc))
            
            # 排序并合并
            chunks.sort(key=lambda x: x[0])
            content = "\n".join([chunk[1] for chunk in chunks])
            
            return content
        except Exception as e:
            logger.error(f"获取文档内容失败: {e}")
            return ""
    
    async def search_in_folder(self, query: str, folder_name: str = None, limit: int = 5) -> list:
        """在指定文件夹中搜索"""
        # 生成查询向量
        query_embedding = self.embeddings.embed_query(query)
        
        # 构建查询条件
        where_condition = {}
        if folder_name:
            where_condition["folder"] = folder_name
        
        # 搜索
        results = self.collection.query(
            query_embeddings=[query_embedding],
            n_results=limit,
            where=where_condition if where_condition else None,
            include=["documents", "metadatas", "distances"]
        )
        
        # 格式化结果
        search_results = []
        for i in range(len(results["documents"][0])):
            search_results.append({
                "doc_id": results["metadatas"][0][i]["doc_id"],
                "filename": results["metadatas"][0][i]["filename"],
                "folder": results["metadatas"][0][i].get("folder"),
                "content": results["documents"][0][i],
                "score": 1 - results["distances"][0][i]
            })
        
        return search_results
    
    async def list_folders(self) -> list:
        """获取所有文件夹列表"""
        try:
            # 获取所有文档的元数据
            all_results = self.collection.get(include=["metadatas"])
            
            # 提取唯一的文件夹名称
            folders = set()
            for metadata in all_results["metadatas"]:
                folder = metadata.get("folder")
                if folder:
                    folders.add(folder)
            
            # 统计每个文件夹的文档数量
            folder_stats = []
            for folder in folders:
                doc_count = len(set(
                    metadata["doc_id"] for metadata in all_results["metadatas"]
                    if metadata.get("folder") == folder
                ))
                folder_stats.append({
                    "name": folder,
                    "document_count": doc_count
                })
            
            # 添加根目录统计
            root_count = len(set(
                metadata["doc_id"] for metadata in all_results["metadatas"]
                if not metadata.get("folder")
            ))
            if root_count > 0:
                folder_stats.insert(0, {
                    "name": "根目录",
                    "document_count": root_count
                })
            
            return sorted(folder_stats, key=lambda x: x["name"])
        except Exception as e:
            logger.error(f"获取文件夹列表失败: {e}")
            return []
    
    async def list_documents_by_folder(self, folder_name: str) -> list:
        """获取指定文件夹中的文档"""
        try:
            # 构建查询条件
            if folder_name == "根目录":
                # 查询没有文件夹的文档
                all_results = self.collection.get(include=["metadatas"])
                filtered_metadatas = [
                    metadata for metadata in all_results["metadatas"]
                    if not metadata.get("folder")
                ]
            else:
                # 查询指定文件夹的文档
                results = self.collection.get(
                    where={"folder": folder_name},
                    include=["metadatas"]
                )
                filtered_metadatas = results["metadatas"]
            
            # 按文档ID分组
            docs_dict = {}
            for metadata in filtered_metadatas:
                doc_id = metadata["doc_id"]
                if doc_id not in docs_dict:
                    docs_dict[doc_id] = {
                        "id": doc_id,
                        "filename": metadata["filename"],
                        "folder": metadata.get("folder"),
                        "created_at": metadata["created_at"]
                    }
            
            return list(docs_dict.values())
        except Exception as e:
            logger.error(f"获取文件夹文档失败: {e}")
            return []
    
    async def delete_document(self, doc_id: str) -> bool:
        """删除指定文档"""
        try:
            # 获取文档的所有块ID
            results = self.collection.get(
                where={"doc_id": doc_id},
                include=["metadatas"]
            )
            
            if not results["ids"]:
                logger.warning(f"文档不存在: {doc_id}")
                return False
            
            # 删除所有相关的块
            self.collection.delete(ids=results["ids"])
            logger.info(f"文档删除成功: {doc_id}")
            return True
            
        except Exception as e:
            logger.error(f"删除文档失败: {e}")
            return False
    
    async def delete_folder(self, folder_name: str) -> int:
        """删除整个文件夹及其所有文档"""
        try:
            # 构建查询条件
            if folder_name == "根目录":
                # 删除没有文件夹的文档
                all_results = self.collection.get(include=["metadatas"])
                ids_to_delete = [
                    results["ids"][i] for i, metadata in enumerate(all_results["metadatas"])
                    if not metadata.get("folder")
                ]
            else:
                # 删除指定文件夹的文档
                results = self.collection.get(
                    where={"folder": folder_name},
                    include=["metadatas"]
                )
                ids_to_delete = results["ids"]
            
            if ids_to_delete:
                self.collection.delete(ids=ids_to_delete)
                
            # 统计删除的文档数量（按doc_id去重）
            doc_ids = set()
            for metadata in (all_results["metadatas"] if folder_name == "根目录" else results["metadatas"]):
                if folder_name == "根目录":
                    if not metadata.get("folder"):
                        doc_ids.add(metadata["doc_id"])
                else:
                    if metadata.get("folder") == folder_name:
                        doc_ids.add(metadata["doc_id"])
            
            logger.info(f"文件夹删除成功: {folder_name}, 删除文档数: {len(doc_ids)}")
            return len(doc_ids)
            
        except Exception as e:
            logger.error(f"删除文件夹失败: {e}")
            return 0
    
    async def get_statistics(self) -> dict:
        """获取系统统计信息"""
        try:
            all_results = self.collection.get(include=["metadatas"])
            
            # 统计文档数量
            doc_ids = set(metadata["doc_id"] for metadata in all_results["metadatas"])
            total_docs = len(doc_ids)
            
            # 统计文件夹数量
            folders = set()
            for metadata in all_results["metadatas"]:
                folder = metadata.get("folder")
                if folder:
                    folders.add(folder)
            
            # 统计文件类型
            file_types = {}
            for metadata in all_results["metadatas"]:
                filename = metadata["filename"]
                ext = filename.split('.')[-1].lower() if '.' in filename else 'unknown'
                file_types[ext] = file_types.get(ext, 0) + 1
            
            # 统计总块数
            total_chunks = len(all_results["metadatas"])
            
            return {
                "total_documents": total_docs,
                "total_folders": len(folders),
                "total_chunks": total_chunks,
                "file_types": file_types,
                "folders": list(folders)
            }
        except Exception as e:
            logger.error(f"获取统计信息失败: {e}")
            return {}
    
    async def get_document_preview(self, doc_id: str, max_length: int = 500) -> str:
        """获取文档预览（前N个字符）"""
        try:
            content = await self.get_document_content(doc_id)
            if not content:
                return ""
            
            # 返回前max_length个字符
            preview = content[:max_length]
            if len(content) > max_length:
                preview += "..."
            
            return preview
        except Exception as e:
            logger.error(f"获取文档预览失败: {e}")
            return ""
    
    async def list_documents(self) -> list:
        """列出所有文档"""
        # 获取所有唯一的文档
        all_results = self.collection.get(include=["metadatas"])
        
        # 按文档ID分组
        docs_dict = {}
        for metadata in all_results["metadatas"]:
            doc_id = metadata["doc_id"]
            if doc_id not in docs_dict:
                docs_dict[doc_id] = {
                    "id": doc_id,
                    "filename": metadata["filename"],
                    "created_at": metadata["created_at"]
                }
        
        return list(docs_dict.values())
