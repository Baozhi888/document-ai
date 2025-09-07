from pydantic import BaseModel
from typing import Optional, List

class SearchRequest(BaseModel):
    query: str
    limit: Optional[int] = 5
    folder: Optional[str] = None

class SummaryRequest(BaseModel):
    doc_id: str

class DocumentResponse(BaseModel):
    id: str
    filename: str
    folder: Optional[str] = None
    content_preview: str
    created_at: str

class SearchResult(BaseModel):
    doc_id: str
    filename: str
    folder: Optional[str] = None
    content: str
    score: float

class FolderInfo(BaseModel):
    name: str
    document_count: int
