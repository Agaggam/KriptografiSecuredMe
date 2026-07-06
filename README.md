# SecureMed Transfer 🛡️

SecureMed Transfer adalah sebuah purwarupa (prototype) sistem informasi pengiriman **Rekam Medis (Medical Records)** yang mengedepankan kerahasiaan end-to-end. 

Sistem ini menggabungkan dua teknik keamanan siber:
1. **Kriptografi (AES-256-GCM)**: Untuk mengenkripsi teks rekam medis asli menjadi pesan acak (ciphertext) yang tidak bisa dibaca tanpa *passphrase*.
2. **Steganografi (Least Significant Bit / LSB)**: Untuk menyembunyikan pesan acak tersebut ke dalam piksel gambar *cover* (seperti citra rontgen/X-Ray) sehingga secara kasat mata, perantara tidak akan menyadari adanya data rahasia di dalam gambar tersebut.

## Fitur Utama ✨
- **Role-Based Access**: Dukungan dua peran utama yaitu **Pengirim** (Dokter A) dan **Penerima** (Dokter B).
- **Enkripsi Kuat**: Menggunakan algoritma enkripsi standar militer AES dengan mode GCM (*Galois/Counter Mode*) dan PBKDF2 (100,000 iterasi) untuk *Key Derivation*.
- **Otentikasi Integritas (GCM)**: Menolak dekripsi secara otomatis jika ada *satu piksel pun* atau informasi dalam gambar stego yang dimanipulasi atau diubah selama pengiriman.
- **Stego Quality Verification**: Secara real-time menampilkan metrik kualitas citra hasil (*Stego Image*) menggunakan nilai **PSNR (Peak Signal-to-Noise Ratio)** dan **MSE (Mean Squared Error)**.
- **Audit History Dashboard**: Dasbor riwayat interaktif yang melacak seluruh transfer, tingkat keberhasilan, dan payload, namun *tidak* menyimpan isi pesan mentah untuk mematuhi kaidah keamanan end-to-end.

---

## 🛠️ Tech Stack
- **Backend**: Python, FastAPI, SQLAlchemy, SQLite, Cryptography (Fernet/AES), NumPy (Pixel manipulation).
- **Frontend**: React (Vite), TypeScript, Tailwind CSS, Lucide React (Icons).

---

## 🚀 Cara Instalasi & Menjalankan Sistem

Pastikan komputer Anda sudah terinstal **Python 3.10+** dan **Node.js (npm)**.

### 1. Menjalankan Backend (Python / FastAPI)
Buka terminal baru, lalu masuk ke folder `backend`:
```bash
cd backend

# Buat virtual environment
python -m venv venv

# Aktifkan virtual environment
# Windows:
.\venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install semua dependensi
pip install -r requirements.txt

# Jalankan server backend FastAPI
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
Server *backend* akan berjalan di `http://127.0.0.1:8000`. Database SQLite (`securemed.db`) akan otomatis dibuat pada saat server pertama kali menyala.

### 2. Menjalankan Frontend (React / Vite)
Buka terminal baru yang lain, lalu masuk ke folder `frontend`:
```bash
cd frontend

# Install seluruh package
npm install

# Jalankan development server
npm run dev
```
Buka browser dan akses URL yang muncul di terminal (biasanya `http://localhost:5173`).

---

## 🧪 Cara Menjalankan Testing (Unit Tests)

Proyek ini dilengkapi dengan skrip *unit test* di sisi Backend untuk memastikan fungsi Kriptografi dan Steganografi berjalan dengan sempurna (mengetes batas ukuran, keberhasilan enkripsi-dekripsi LSB, pencegahan kerusakan *file*, dsb).

1. Pastikan Anda berada di folder `backend` dan *virtual environment* (`venv`) sudah aktif.
2. Jalankan perintah:
```bash
python app/tests.py
```
3. Terminal akan menampilkan deretan log dari setiap skenario pengujian, dan akan menampilkan hasil `OK` jika seluruh fungsi utama aman dan berfungsi dengan baik.

---

## 📖 Cara Penggunaan Aplikasi

1. **Registrasi**
   - Buat minimal dua akun: Satu akun sebagai **Pengirim** dan satu akun sebagai **Penerima**.
2. **Proses Encode (Sisi Pengirim)**
   - Login dengan akun Pengirim.
   - Buka menu **Encode Record**.
   - Unggah gambar sampul (.png), misal gambar Rontgen.
   - Ketikkan data rekam medis rahasia.
   - Pilih *Recipient* (Penerima yang dituju) dan masukkan *Passphrase* (kunci rahasia).
   - Klik proses, lalu Anda dapat mengunduh **Stego Image** yang dihasilkan (lengkap dengan info PSNR).
3. **Proses Decode (Sisi Penerima)**
   - Login dengan akun Penerima.
   - Buka menu **Decode Record**.
   - Unggah **Stego Image** yang Anda terima dari Pengirim tadi.
   - Pilih *Sender* (Siapa yang mengirimkannya) dan masukkan *Passphrase* yang benar.
   - Klik proses, teks rahasia akan diekstrak dan bisa dibaca langsung dari layar (Decrypted Record).
4. **Audit (Dashboard & History)**
   - Di kedua peran, Anda bisa mengecek **Dashboard** dan **Transfer History** untuk melihat status log setiap aksi tanpa merusak privasi data isi pesannya.

---
*Dibuat untuk keperluan akademik dan penelitian.*
