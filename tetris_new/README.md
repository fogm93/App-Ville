# Tetris Sederhana

Game Tetris klasik yang dibuat dengan HTML5 Canvas + CSS + JavaScript murni (tanpa library).

## Cara Menjalankan

Cukup buka file `index.html` di browser favorit Anda:

```bash
# dari direktori tetris_new
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

Atau jalankan HTTP server kecil (opsional):

```bash
python3 -m http.server 8080
# lalu buka http://localhost:8080
```

## Kontrol

| Tombol | Aksi |
|--------|------|
| &larr; / &rarr; | Gerak kiri / kanan |
| &darr; | Soft drop (turun cepat) |
| &uarr; atau X | Rotasi balok |
| Space | Hard drop (langsung jatuh) |
| P | Pause / resume |

## Fitur

- 7 jenis tetromino standar (I, O, T, S, Z, J, L) dengan warna khas
- Preview balok berikutnya
- Sistem skor klasik (single / double / triple / tetris)
- Level naik otomatis setiap 10 baris — kecepatan bertambah
- Pause & restart
- Wall kick sederhana saat rotasi di tepi board
