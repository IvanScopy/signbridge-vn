from sqlalchemy import Column, Integer, String, Text, Index
from db.database import Base

class Sign(Base):
    __tablename__ = "signs"

    id            = Column(Integer, primary_key=True, autoincrement=True)
    slug          = Column(String(100), unique=True, nullable=False)
    vietnamese_text = Column(String(200), nullable=False)
    category      = Column(String(100))
    keywords      = Column(Text)
    video_key     = Column(String(50))
    video_url     = Column(Text)
    region        = Column(String(1))   # 'B', 'T', 'N', or NULL
    status        = Column(String(20))

    __table_args__ = (
        Index("idx_signs_vn_text", "vietnamese_text"),
        Index("idx_signs_region", "region"),
    )
