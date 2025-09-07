import json
import hashlib
from pathlib import Path
from typing import Optional, Any
from ..utils.logger import setup_logger

logger = setup_logger()

class CacheService:
    def __init__(self, cache_dir: str = "./cache"):
        self.cache_dir = Path(cache_dir)
        self.cache_dir.mkdir(exist_ok=True)
        
    def _get_cache_key(self, key: str) -> str:
        """生成缓存键的哈希值"""
        return hashlib.md5(key.encode()).hexdigest()
    
    def _get_cache_path(self, key: str) -> Path:
        """获取缓存文件路径"""
        cache_key = self._get_cache_key(key)
        return self.cache_dir / f"{cache_key}.json"
    
    def get(self, key: str) -> Optional[Any]:
        """获取缓存"""
        try:
            cache_path = self._get_cache_path(key)
            if cache_path.exists():
                with open(cache_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                logger.debug(f"缓存命中: {key}")
                return data
        except Exception as e:
            logger.warning(f"缓存读取失败: {e}")
        return None
    
    def set(self, key: str, value: Any) -> bool:
        """设置缓存"""
        try:
            cache_path = self._get_cache_path(key)
            with open(cache_path, 'w', encoding='utf-8') as f:
                json.dump(value, f, ensure_ascii=False, indent=2)
            logger.debug(f"缓存设置: {key}")
            return True
        except Exception as e:
            logger.warning(f"缓存设置失败: {e}")
            return False
    
    def delete(self, key: str) -> bool:
        """删除缓存"""
        try:
            cache_path = self._get_cache_path(key)
            if cache_path.exists():
                cache_path.unlink()
                logger.debug(f"缓存删除: {key}")
                return True
        except Exception as e:
            logger.warning(f"缓存删除失败: {e}")
        return False
    
    def clear(self) -> bool:
        """清空所有缓存"""
        try:
            for cache_file in self.cache_dir.glob("*.json"):
                cache_file.unlink()
            logger.info("缓存已清空")
            return True
        except Exception as e:
            logger.error(f"缓存清空失败: {e}")
            return False

# 全局缓存实例
cache_service = CacheService()
