from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import timedelta
import os
from typing import List
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.responses import Response

from . import models, database, auth, crypto_utils, stego_utils
from .database import engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="SecureMed Transfer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/auth/register", response_model=models.UserResponse)
def register(user: models.UserCreate, db: Session = Depends(database.get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    if user.role not in ["Pengirim", "Penerima"]:
        raise HTTPException(status_code=400, detail="Role must be Pengirim or Penerima")

    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(username=user.username, password_hash=hashed_password, role=user.role)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/api/auth/login", response_model=models.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.username == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = auth.create_access_token(
        data={"sub": user.username}
    )
    return {"access_token": access_token, "token_type": "bearer", "role": user.role, "username": user.username}


@app.get("/api/users", response_model=List[models.UserResponse])
def get_users(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    users = db.query(models.User).all()
    return users

@app.post("/api/encode")
async def encode_data(
    cover_image: UploadFile = File(...),
    medical_record: str = Form(...),
    passphrase: str = Form(...),
    recipient_username: str = Form(...),
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_sender)
):
    try:
        cover_bytes = await cover_image.read()
        encrypted_payload = crypto_utils.encrypt(medical_record, passphrase)
        
        stego_bytes, psnr, mse = stego_utils.embed_data(cover_bytes, encrypted_payload)
        
        # Log to DB
        log = models.TransferLog(
            sender_username=current_user.username,
            recipient_username=recipient_username,
            filename=cover_image.filename,
            data_size=len(encrypted_payload),
            status="Success",
            psnr=psnr,
            mse=mse,
            action_type="Encode"
        )
        db.add(log)
        db.commit()
        
        return Response(content=stego_bytes, media_type="image/png", headers={
            "X-PSNR": str(psnr),
            "X-MSE": str(mse),
            "Access-Control-Expose-Headers": "X-PSNR, X-MSE"
        })
        
    except ValueError as e:
         # Log to DB
        log = models.TransferLog(
            sender_username=current_user.username,
            recipient_username=recipient_username,
            filename=cover_image.filename,
            data_size=0,
            status=f"Failed: {str(e)}",
            action_type="Encode"
        )
        db.add(log)
        db.commit()
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/decode")
async def decode_data(
    stego_image: UploadFile = File(...),
    passphrase: str = Form(...),
    sender_username: str = Form(...),
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_recipient)
):
    try:
        stego_bytes = await stego_image.read()
        encrypted_payload = stego_utils.extract_data(stego_bytes)
        
        plaintext = crypto_utils.decrypt(encrypted_payload, passphrase)
        
        # Log to DB
        log = models.TransferLog(
            sender_username=sender_username,
            recipient_username=current_user.username,
            filename=stego_image.filename,
            data_size=len(encrypted_payload),
            status="Success",
            action_type="Decode"
        )
        db.add(log)
        db.commit()
        
        return {"decrypted_text": plaintext}
        
    except ValueError as e:
         log = models.TransferLog(
            sender_username=sender_username,
            recipient_username=current_user.username,
            filename=stego_image.filename,
            data_size=0,
            status=f"Failed: {str(e)}",
            action_type="Decode"
        )
         db.add(log)
         db.commit()
         raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/history")
def get_history(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role == "Pengirim":
        logs = db.query(models.TransferLog).filter(models.TransferLog.sender_username == current_user.username).order_by(models.TransferLog.timestamp.desc()).all()
    else:
        logs = db.query(models.TransferLog).filter(models.TransferLog.recipient_username == current_user.username).order_by(models.TransferLog.timestamp.desc()).all()
    return logs

@app.get("/api/dashboard/stats")
def get_stats(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    if current_user.role == "Pengirim":
        logs = db.query(models.TransferLog).filter(models.TransferLog.sender_username == current_user.username).all()
    else:
        logs = db.query(models.TransferLog).filter(models.TransferLog.recipient_username == current_user.username).all()
        
    total_transfers = len(logs)
    successful = sum(1 for log in logs if log.status == "Success")
    failed = total_transfers - successful
    
    avg_data_size = sum(log.data_size for log in logs if log.data_size) / successful if successful > 0 else 0
    
    psnr_logs = [log.psnr for log in logs if log.psnr is not None]
    avg_psnr = sum(psnr_logs) / len(psnr_logs) if len(psnr_logs) > 0 else 0
    
    return {
        "total_transfers": total_transfers,
        "successful_transfers": successful,
        "failed_transfers": failed,
        "avg_data_size": avg_data_size,
        "avg_psnr": avg_psnr
    }
