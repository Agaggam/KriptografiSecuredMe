from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime, timezone
from .database import Base
from pydantic import BaseModel
from typing import Optional

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password_hash = Column(String)
    role = Column(String) # "Pengirim" or "Penerima"

class TransferLog(Base):
    __tablename__ = "transfer_logs"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    sender_username = Column(String, index=True, nullable=True)
    recipient_username = Column(String, index=True, nullable=True)
    filename = Column(String)
    data_size = Column(Integer)
    status = Column(String) # "Success", "Failed"
    psnr = Column(Float, nullable=True)
    mse = Column(Float, nullable=True)
    action_type = Column(String) # "Encode" or "Decode"

# Pydantic models for API
class UserCreate(BaseModel):
    username: str
    password: str
    role: str

class UserResponse(BaseModel):
    id: int
    username: str
    role: str

    class Config:
        from_attributes = True
        
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    username: str
