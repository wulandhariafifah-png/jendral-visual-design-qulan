#!/usr/bin/env python3
"""Pulihkan file biner dari pasangan .b64.txt di repo ini.

Jalur unggah snapshot GitHub hanya menerima teks UTF-8, jadi gambar
canonical Selin dan font disimpan sebagai base64. Jalankan dari akar repo:
    python3 tools/decode-assets.py
"""
import base64
import os
import sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
count = 0
for dirpath, _dirnames, filenames in os.walk(root):
    for name in filenames:
        if not name.endswith(".b64.txt"):
            continue
        src = os.path.join(dirpath, name)
        dst = src[: -len(".b64.txt")]
        with open(src, "rb") as fh:
            data = base64.b64decode(fh.read())
        with open(dst, "wb") as fh:
            fh.write(data)
        count += 1
        print("pulih:", os.path.relpath(dst, root))
print(f"selesai: {count} file biner dipulihkan")
sys.exit(0 if count else 1)
