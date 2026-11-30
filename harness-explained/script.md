# AI (An Info) · Harness itu apa? Naskah VO

Untuk rekam VO manual. Video menyesuaikan diri ke rekamanmu (`scripts/build_vo.py`), jadi durasi di bawah cuma patokan, bukan wajib.

**Cara rekam**
- Satu baris = satu file: `h1.wav`, `b1.wav`, … `o1.wav` (m4a dari HP juga bisa).
- Kasih jeda 1 detik sebelum dan sesudah tiap baris. Diam di awal dan akhir dipotong otomatis.
- Tanda: ↗ nada naik (pertanyaan), ↘ nada turun dan tegas, `|` jeda pendek.
- Total sekitar 40 detik. Boleh lebih santai, asal di bawah 60 detik.

| # | File | Durasi VO cloning | Di layar | Ucapkan |
|---|---|---|---|---|
| 1 | `h1` | 4,0 dtk | "Harness itu apa sih?" + "AI harness", "agent harness", "harness engineering" | Kalian sering denger kata *harness*? ↗ \| AI harness, \| agent harness. \| Itu apa sih? ↗ |
| 2 | `b1` | 2,1 dtk | "Model AI itu kayak otak", chat minta rapikan folder | Gampangnya gini. \| Model AI itu kayak otak. ↘ |
| 3 | `b2` | 4,0 dtk | AI cuma balas langkah-langkah, cap "CUMA NGASIH SARAN" | Pinter, bisa jawab apa aja. \| Tapi nggak bisa gerak. \| Cuma bisa ngasih saran. ↘ |
| 4 | `n1` | 4,8 dtk | "Harness = badannya", lingkaran oranye menutup model | Nah, harness itu badannya. \| Program yang membungkus modelnya, \| biar bisa beneran kerja. ↘ |
| 5 | `i0` | 0,8 dtk | "Isi harness" | Isinya ada empat. |
| 6 | `i1` | 3,4 dtk | Alat (tools) | Satu, alat. \| Buat baca file, jalanin perintah, sampai cari di web. |
| 7 | `i2` | 3,2 dtk | Putaran kerja | Dua, putaran kerja. \| Dikerjain, dicek, diulang sampai beres. |
| 8 | `i3` | 2,3 dtk | Memori | Tiga, memori. \| Biar inget isi obrolan kalian. |
| 9 | `i4` | 3,8 dtk | Izin | Terakhir, izin. \| Dia nanya dulu sebelum ngelakuin hal yang berisiko. ↘ |
| 10 | `e1` | 3,8 dtk | Terminal Claude Code, "Claude Code = model + harness" | Contohnya Claude Code. \| Otaknya model Claude, \| badannya ya harness-nya. ↘ |
| 11 | `o1` | 4,0 dtk | Kartu "Istilah AI apa yang masih bikin bingung?" + kolom komentar | Kalau kalian, istilah AI apa yang masih bikin bingung? ↗ \| Jawab di komentar ya! |

**Catatan**
- Baris 9 boleh "Empat, izin." kalau lebih enak. Yang pakai "Terakhir" cuma karena suara clone menelan suku kata "Em".
- Baris 11: kartu di video bertuliskan "Istilah AI apa yang masih bikin bingung?". Kalau kamu ganti kalimatnya, bilang saja, nanti kartunya ikut disesuaikan.
- Setelah 11 file siap: `python3 scripts/build_vo.py h1=h1.wav b1=b1.wav … o1=o1.wav`, lalu `npm run render`. Caption dan timing scene ikut rekamanmu.
