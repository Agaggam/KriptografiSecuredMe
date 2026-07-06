import unittest
import os
import io
from PIL import Image
import numpy as np
from crypto_utils import encrypt, decrypt
from stego_utils import embed_data, extract_data

class TestSecureMedTransfer(unittest.TestCase):
    
    def test_crypto_round_trip(self):
        passphrase = "strong-password-123"
        medical_record = "Patient Name: John Doe\nDiagnosis: Hypertension\nNotes: Prescribed medication."
        
        payload = encrypt(medical_record, passphrase)
        
        # Test valid decrypt
        decrypted = decrypt(payload, passphrase)
        self.assertEqual(medical_record, decrypted)
        
        # Test invalid password
        with self.assertRaises(ValueError):
            decrypt(payload, "wrong-password")
            
        # Test tampering
        tampered_payload = bytearray(payload)
        tampered_payload[-1] ^= 1 # flip a bit in ciphertext/tag
        with self.assertRaises(ValueError):
            decrypt(bytes(tampered_payload), passphrase)

    def create_dummy_image(self, width=100, height=100) -> bytes:
        img_array = np.random.randint(0, 256, (height, width, 3), dtype=np.uint8)
        img = Image.fromarray(img_array)
        img_io = io.BytesIO()
        img.save(img_io, format='PNG')
        return img_io.getvalue()
        
    def test_stego_round_trip(self):
        cover_img = self.create_dummy_image(100, 100)
        data = b"Hello secret world!"
        
        stego_img, psnr, mse = embed_data(cover_img, data)
        self.assertTrue(psnr > 0)
        
        extracted_data = extract_data(stego_img)
        self.assertEqual(data, extracted_data)
        
    def test_stego_capacity(self):
        cover_img = self.create_dummy_image(10, 10) # 10x10x3 = 300 bits capacity = 37 bytes
        # Header is 4 bytes, so we can store 33 bytes max
        data = b"A" * 34
        with self.assertRaises(ValueError):
            embed_data(cover_img, data)

if __name__ == '__main__':
    unittest.main()
