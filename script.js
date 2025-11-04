// Menunggu sampai semua konten HTML (DOM) selesai dimuat
document.addEventListener("DOMContentLoaded", () => {
  // --- (DIHAPUS) Logika Dark Mode dipindah ke index.html ---
  // Ini untuk menghindari duplikasi jika script.js lama ter-cache

  // Dapatkan semua tombol level
  const tombolLevel = document.querySelectorAll(".level-btn");

  // Tambahkan event listener untuk setiap tombol
  tombolLevel.forEach((tombol) => {
    tombol.addEventListener("click", () => {
      // 1. Hapus status 'active' dari SEMUA tombol
      tombolLevel.forEach((btn) => btn.classList.remove("active"));

      // 2. Tambahkan status 'active' ke tombol yang BARU DIKLIK
      tombol.classList.add("active");

      // 3. Ambil level dari atribut 'data-level' (misal: "5", "4", "3")
      const levelDipilih = tombol.dataset.level;

      // 4. Panggil fungsi muat data dengan level yang sesuai
      muatKosakata(levelDipilih);
    });
  });

  // Muat N5 sebagai default saat halaman pertama kali dibuka
  muatKosakata(5);
});

// Fungsi ini sekarang menerima parameter 'level' (misal: 5, 4, 3, dst.)
async function muatKosakata(level) {
  // 1. Tentukan lokasi file data kita (PASTIKAN NAMA INI SAMA PERSIS)
  const url = `n${level}-data.json`; // Nama file sekarang dinamis, cth: "n5-data.json"

  // 2. Dapatkan elemen-elemen dari HTML
  const wadahList = document.getElementById("daftar-kosakata");
  const wadahLoading = document.getElementById("wadah-loading");
  const judulHalaman = document.getElementById("judul-halaman");

  // 3. Bersihkan daftar lama & tampilkan status loading
  wadahList.innerHTML = ""; // Kosongkan daftar kata sebelumnya
  wadahLoading.style.display = "flex"; // (DIUBAH) Gunakan 'flex' untuk menengahkan spinner
  wadahLoading.innerHTML = '<div class="spinner"></div>'; // (DIUBAH) Pastikan spinner yang tampil
  judulHalaman.textContent = `Daftar Kosakata N${level}`; // Update judul halaman

  try {
    // 4. Ambil data dari file (tunggu sampai selesai)
    const response = await fetch(url);

    // Jika respons tidak ok (misal: file not found 404), lempar error
    if (!response.ok) {
      // Beri pesan error yang lebih spesifik
      throw new Error(
        `File ${url} tidak ditemukan (Error ${response.status}). Pastikan Anda sudah membuat file-nya.`
      );
    }

    // 5. Ubah respons menjadi format JSON (tunggu sampai selesai)
    const dataJson = await response.json();

    // 6. Ambil array kosakatanya dari properti "words"
    const listKosakata = dataJson.words;

    // 7. Sembunyikan pesan "Memuat data..."
    wadahLoading.style.display = "none";

    // --- (PERUBAHAN LOGIKA UNTUK NOMOR DAN LAYOUT BARU) ---
    // 8. Loop (ulangi) setiap kata di dalam data
    listKosakata.forEach((kata, index) => {
      // Buat elemen <li> baru
      const item = document.createElement("li");

      // 1. Buat elemen <span> untuk NOMOR
      const numberSpan = document.createElement("span");
      numberSpan.className = "list-number";
      numberSpan.textContent = `${index + 1}.`; // index dimulai dari 0, jadi + 1

      // 2. Buat <div> untuk membungkus konten (kata & arti)
      const contentDiv = document.createElement("div");
      contentDiv.className = "list-content";

      // 3. Buat <span> untuk kata Jepang
      const kataJepang = document.createElement("span");
      kataJepang.className = "list-japanese";
      // Cek jika furigana ada, baru tampilkan
      let furigana = kata.furigana || "";
      kataJepang.textContent = furigana
        ? `${kata.word} (${furigana})`
        : kata.word;

      // 4. Buat <span> untuk arti
      const kataArti = document.createElement("span");
      kataArti.className = "list-meaning";
      kataArti.textContent = kata.meaning;

      // 5. Gabungkan semua elemen
      contentDiv.appendChild(kataJepang);
      contentDiv.appendChild(kataArti);

      item.appendChild(numberSpan);
      item.appendChild(contentDiv);

      // --- (KODE BARU DITAMBAHKAN DI SINI) ---
      // Tambahkan event listener 'click' ke setiap item <li>
      item.addEventListener("click", () => {
        // 'toggle' akan menambah/menghapus kelas 'zoomed' secara otomatis
        item.classList.toggle("zoomed");
      });
      // --- (AKHIR KODE BARU) ---

      // 6. Masukkan elemen <li> ke dalam wadah <ul>
      wadahList.appendChild(item);
    });
    // --- (AKHIR PERUBAHAN) ---

    console.log(`Berhasil memuat ${listKosakata.length} kata untuk N${level}.`);
  } catch (error) {
    // Tampilkan pesan error jika file gagal dimuat
    console.error("Gagal memuat file JSON:", error);

    // (DIUBAH) Tampilkan error di halaman
    wadahLoading.innerHTML = `<p style="color: #e53e3e; font-weight: 500;">Gagal memuat data.</p><p style="font-size: 0.9em; margin-top: 5px;">Detail: ${error.message}</p>`;
  }
}
