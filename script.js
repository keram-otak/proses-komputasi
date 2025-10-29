// --- Inisialisasi Chart.js ---
let komputasiChart;

document.addEventListener('DOMContentLoaded', () => {
    // Inisialisasi grafik saat DOM selesai dimuat
    initializeChart();
    
    // Setup event listener untuk Drag-and-Drop
    setupDragAndDrop();
    
    // Setup event listener untuk tombol Mulai Belajar
    document.getElementById('mulai-belajar').addEventListener('click', () => {
        document.getElementById('pembuka').style.display = 'none';
        document.getElementById('konten-utama').style.display = 'block';
    });

    // Inisialisasi simulasi dengan nilai awal
    simulasiKomputasi();
});

/**
 * Fungsi untuk menampilkan/menyembunyikan penjelasan singkat di bagian Materi Interaktif.
 * @param {string} id - ID tahap materi ('input', 'proses', 'output').
 */
function showExplanation(id) {
    const expElement = document.getElementById(`exp-${id}`);
    const allExpElements = document.querySelectorAll('[id^="exp-"]');
    
    allExpElements.forEach(el => {
        if (el.id !== `exp-${id}` && !el.classList.contains('hidden')) {
            el.classList.add('hidden');
        }
    });

    // Toggle tampilan penjelasan
    expElement.classList.toggle('hidden');
}


// --- Latihan Interaktif: Kuis Pilihan Ganda ---

/**
 * Memeriksa jawaban Pilihan Ganda dan menghitung skor.
 */
function checkPG() {
    const answers = {
        soal1: "CPU", // Jawaban B
        soal2: "Output"  // Jawaban C
    };
    let score = 0;
    const totalSoal = 2;
    const scorePerSoal = 100 / totalSoal;

    for (let i = 1; i <= totalSoal; i++) {
        const questionName = `soal${i}`;
        const feedbackElement = document.getElementById(`feedback${i}`);
        const selectedOption = document.querySelector(`input[name="${questionName}"]:checked`);
        
        // Reset feedback
        feedbackElement.classList.add('hidden');
        feedbackElement.textContent = '';
        feedbackElement.classList.remove('text-green-500', 'text-red-500');

        if (selectedOption) {
            const selectedJawaban = selectedOption.getAttribute('data-jawaban');
            if (selectedJawaban === answers[questionName]) {
                score += scorePerSoal;
                feedbackElement.textContent = `✅ Benar! Komponen utama proses adalah ${answers[questionName]}.`;
                feedbackElement.classList.add('text-green-500');
            } else {
                feedbackElement.textContent = `❌ Salah. Jawaban yang benar adalah ${answers[questionName]}.`;
                feedbackElement.classList.add('text-red-500');
            }
        } else {
            feedbackElement.textContent = "Silakan pilih jawaban terlebih dahulu.";
            feedbackElement.classList.add('text-red-500');
        }
        
        feedbackElement.classList.remove('hidden');
    }

    // Tampilkan skor
    const skorElement = document.getElementById('skor-pg');
    skorElement.textContent = `Skor Pilihan Ganda Anda: ${score} / 100`;
    
    // Simpan skor PG ke memori untuk Evaluasi Akhir
    localStorage.setItem('skorPG', score);
}

// --- Latihan Interaktif: Drag and Drop ---

/**
 * Menyiapkan fungsionalitas Drag-and-Drop.
 */
function setupDragAndDrop() {
    const draggables = document.querySelectorAll('.drag-source');
    const dropTargets = document.querySelectorAll('.drop-target');

    draggables.forEach(drag => {
        drag.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', e.target.id);
            setTimeout(() => {
                e.target.classList.add('opacity-50', 'border-dashed');
            }, 0);
        });
        
        drag.addEventListener('dragend', (e) => {
            e.target.classList.remove('opacity-50', 'border-dashed');
        });
    });

    dropTargets.forEach(target => {
        target.addEventListener('dragover', (e) => {
            e.preventDefault(); // Mengizinkan drop
            target.classList.add('bg-purple-200'); // Efek hover saat drag di atas target
        });

        target.addEventListener('dragleave', (e) => {
            target.classList.remove('bg-purple-200');
        });

        target.addEventListener('drop', (e) => {
            e.preventDefault();
            target.classList.remove('bg-purple-200');
            const data = e.dataTransfer.getData('text/plain');
            const draggableElement = document.getElementById(data);
            
            // Pindahkan elemen yang didrag
            // Catatan: Drop target sekarang bisa menampung banyak item
            target.appendChild(draggableElement);
            draggableElement.classList.remove('bg-red-300', 'border-dashed'); // Hapus styling dari drag-source
            draggableElement.classList.add('bg-white', 'shadow', 'm-2'); // Tambah styling untuk elemen yang sudah didrop
        });
    });
}

/**
 * Memeriksa pengelompokan Drag-and-Drop dan menghitung skor.
 */
function checkDragDrop() {
    let correctDrops = 0;
    const totalItems = 5;
    const scorePerItem = 100 / totalItems;
    
    // Definisi Kategori Jawaban
    const correctCategories = {
        'Keyboard': 'Input',
        'Speaker': 'Output',
        'CPU': 'Proses',
        'Mouse': 'Input',
        'Monitor': 'Output'
    };

    // Reset dan hitung skor
    const dropTargets = document.querySelectorAll('.drop-target');
    dropTargets.forEach(target => {
        target.classList.remove('correct-drop', 'incorrect-drop');
        const expectedCategory = target.getAttribute('data-expected-category');
        
        const droppedItems = target.querySelectorAll('.drag-source');
        droppedItems.forEach(item => {
            const itemName = item.textContent;
            if (correctCategories[itemName] === expectedCategory) {
                correctDrops++;
                item.classList.add('correct-drop');
                item.classList.remove('incorrect-drop');
            } else {
                item.classList.add('incorrect-drop');
                item.classList.remove('correct-drop');
            }
        });
    });

    const finalScore = correctDrops * scorePerItem;
    const skorElement = document.getElementById('skor-drag-drop');
    skorElement.textContent = `Skor Drag-and-Drop Anda: ${finalScore} / 100 (${correctDrops} item benar)`;
    
    // Simpan skor DD ke memori untuk Evaluasi Akhir
    localStorage.setItem('skorDD', finalScore);
}

// --- Simulasi Mini & Grafik Interaktif (Chart.js) ---

/**
 * Menginisialisasi grafik Chart.js.
 */
function initializeChart() {
    const ctx = document.getElementById('komputasiChart').getContext('2d');
    
    // Data awal
    const labels = ['Angka A', 'Angka B', 'Hasil Proses (A x B)'];
    const dataValues = [10, 5, 50]; // Contoh: 10 * 5 = 50

    komputasiChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Nilai',
                data: dataValues,
                backgroundColor: [
                    'rgba(255, 99, 132, 0.7)', // Merah (Input A)
                    'rgba(54, 162, 235, 0.7)', // Biru (Input B)
                    'rgba(75, 192, 192, 0.7)'  // Hijau (Output)
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(75, 192, 192, 1)'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Nilai Numerik'
                    }
                }
            },
            plugins: {
                legend: {
                    display: true
                }
            }
        }
    });
}

/**
 * Mengambil data dari input, melakukan proses (perkalian), memperbarui grafik, dan menampilkan output.
 */
function simulasiKomputasi() {
    // 1. INPUT
    const inputA = parseFloat(document.getElementById('input-a').value) || 0;
    const inputB = parseFloat(document.getElementById('input-b').value) || 0;
    
    // 2. PROSES (Perkalian)
    const hasilProses = inputA * inputB;
    
    // 3. OUTPUT
    document.getElementById('hasil-komputasi').textContent = `Hasil: ${hasilProses.toFixed(0)}`;

    // Update data grafik (Visualisasi Output)
    const newValues = [inputA, inputB, hasilProses];
    komputasiChart.data.datasets[0].data = newValues;
    komputasiChart.update();
}


// --- Evaluasi Akhir ---

/**
 * Menghitung dan menampilkan skor total akhir.
 */
function hitungTotalSkor() {
    // Ambil skor dari localStorage, jika tidak ada, default ke 0
    const skorPG = parseFloat(localStorage.getItem('skorPG')) || 0;
    const skorDD = parseFloat(localStorage.getItem('skorDD')) || 0;
    
    const finalSkorPG = document.getElementById('final-skor-pg');
    const finalSkorDD = document.getElementById('final-skor-dd');
    const totalNilaiElement = document.getElementById('total-nilai');
    const finalKeterangan = document.getElementById('final-keterangan');

    finalSkorPG.textContent = skorPG.toFixed(0);
    finalSkorDD.textContent = skorDD.toFixed(0);

    // Nilai akhir adalah rata-rata dari kedua skor
    const totalNilai = ((skorPG + skorDD) / 2).toFixed(0);
    totalNilaiElement.textContent = totalNilai;

    let keterangan = "";
    // Reset warna
    totalNilaiElement.classList.remove('text-red-600', 'text-yellow-600', 'text-green-600');
    
    if (totalNilai >= 90) {
        keterangan = "Luar Biasa! Pemahamanmu tentang Proses Komputasi sangat baik!";
        totalNilaiElement.classList.add('text-green-600');
    } else if (totalNilai >= 70) {
        keterangan = "Bagus! Kamu telah memahami konsep dasar Proses Komputasi dengan baik.";
        totalNilaiElement.classList.add('text-yellow-600');
    } else {
        keterangan = "Terus semangat belajar! Coba ulangi lagi materi dan latihannya.";
        totalNilaiElement.classList.add('text-red-600');
    }
    
    finalKeterangan.textContent = keterangan;
}