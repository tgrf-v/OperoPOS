---
description: Aturan format judul dan larangan menambahkan keterangan atau deskripsi di bawah judul pada OperoPOS
globs: ["src/**/*.tsx", "src/**/*.ts"]
---

# Aturan Format Judul & Heading - OperoPOS

Saat merancang, mengedit, atau menambahkan komponen antarmuka pengguna (UI) di proyek OperoPOS:

1. **Dilarang Menambahkan Teks Keterangan / Deskripsi di Bawah Judul**:
   - Jangan pernah menambahkan teks keterangan, sub-heading, subtitle, atau komponen `<CardDescription>` di bawah judul kartu (`<CardTitle>`), section, tabel, maupun halaman (misalnya teks seperti *"Rincian transaksi, sesi kerja kasir..."*, *"Tren volume transaksi..."*, *"Monitoring menyeluruh..."*, dsb).
   - Biarkan judul tampil bersih, tegas, ringkas, dan *to-the-point* tanpa paragraf keterangan tambahan di bawahnya agar antarmuka tidak terkesan penuh (*cluttered*).

2. **Dilarang Menambahkan Badge di Atas Judul**:
   - Jangan pernah menambahkan badge atau pill badge di atas judul section maupun heading apa pun.

3. **Hindari Banner Quick Action Footer yang Menumpuk**:
   - Jangan menambahkan banner footer atau bar tindakan cepat di bawah tabel/halaman (seperti *"Buka Antrean & Terminal Kasir..."*, *"Manajemen Buku Piutang..."*) kecuali diminta secara eksplisit oleh pengguna.
