import numpy as np
from PIL import Image
import io
import math

def embed_data(cover_image_bytes: bytes, data_bytes: bytes) -> tuple[bytes, float, float]:
    img = Image.open(io.BytesIO(cover_image_bytes))
    if img.format != 'PNG':
        # Convert to PNG if not, but user requirement is strict PNG.
        # We enforce it in the API, but handle it here gracefully.
        pass
    
    img = img.convert('RGB')
    pixels = np.array(img)
    original_pixels = pixels.copy()
    
    h, w, c = pixels.shape
    capacity_bits = h * w * c
    
    # Header: 32-bit integer for length of data_bytes
    data_len = len(data_bytes)
    header_bytes = data_len.to_bytes(4, byteorder='big')
    full_payload = header_bytes + data_bytes
    
    total_bits_needed = len(full_payload) * 8
    
    if total_bits_needed > capacity_bits:
        raise ValueError(f"Cover image too small. Capacity: {capacity_bits // 8} bytes, Needed: {len(full_payload)} bytes.")
        
    # Convert payload to a flat array of bits
    payload_array = np.frombuffer(full_payload, dtype=np.uint8)
    bits = np.unpackbits(payload_array)
    
    # Flatten the image pixels, apply the bits, and reshape back
    flat_pixels = pixels.flatten()
    # Apply bits to LSB
    flat_pixels[:total_bits_needed] = (flat_pixels[:total_bits_needed] & 254) | bits
    
    stego_pixels = flat_pixels.reshape((h, w, c))
    
    # Calculate metrics
    psnr, mse = calculate_metrics(original_pixels, stego_pixels)
    
    stego_img = Image.fromarray(stego_pixels)
    out_io = io.BytesIO()
    stego_img.save(out_io, format='PNG')
    
    return out_io.getvalue(), psnr, mse

def extract_data(stego_image_bytes: bytes) -> bytes:
    img = Image.open(io.BytesIO(stego_image_bytes))
    img = img.convert('RGB')
    pixels = np.array(img)
    
    flat_pixels = pixels.flatten()
    
    # Extract first 32 bits for length
    header_bits = flat_pixels[:32] & 1
    header_bytes = np.packbits(header_bits)
    data_len = int.from_bytes(header_bytes, byteorder='big')
    
    total_bits_needed = (4 + data_len) * 8
    
    if total_bits_needed > len(flat_pixels) or total_bits_needed < 32:
         raise ValueError("Extracted length invalid or exceeds image capacity. Image might not contain valid stego data.")
         
    payload_bits = flat_pixels[32:total_bits_needed] & 1
    payload_bytes = np.packbits(payload_bits)
    
    return payload_bytes.tobytes()

def calculate_metrics(original: np.ndarray, stego: np.ndarray) -> tuple[float, float]:
    mse = np.mean((original.astype(np.float64) - stego.astype(np.float64)) ** 2)
    if mse == 0:
        return 99.0, 0.0
    psnr = 20 * math.log10(255.0 / math.sqrt(mse))
    return psnr, float(mse)
