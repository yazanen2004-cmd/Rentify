from sqlalchemy import Column, Integer, String

from app.db.database import Base


class Test(Base):
    __tablename__ = "test_table"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)