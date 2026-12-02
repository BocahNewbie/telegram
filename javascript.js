// ==========================================
// SISTEM ACAK NAMA - LOGIKA UTAMA (ANIME HAND DRAWN TENSION)
// Created by Bocah Newbie
// ==========================================

let daftarPeserta = [];
let riwayatPemenang = [];
let intervalId = null;
let autoStopTimeout = null;
let sedangAcak = false;

// Load data saat halaman dibuka
window.onload = function () {
    TerapkanKonfigurasi();
    muatDariLocalStorage();
    renderUI();
};

// Terapkan Config Teks ke HTML
function TerapkanKonfigurasi() {
    if (typeof CONFIG === 'undefined') return;

    const headerTitle = document.getElementById('headerTitle');
    const headerSub = document.getElementById('headerSub');
    const btnStartText = document.getElementById('btnStartText');

    if (headerTitle) {
        headerTitle.innerHTML = `
            <span class="w-2.5 h-2.5 rounded-full bg-[#ff2e54] shadow-[0_0_10px_rgba(255,46,84,0.75)]"></span>
            ${escapeHtml(CONFIG.namaAplikasi || 'ROLL THE NAME')} BY ${escapeHtml(CONFIG.pemilikBrand || 'BOCAH NEWBIE')}
        `;
    }
    if (headerSub && CONFIG.subJudul) {
        headerSub.innerText = CONFIG.subJudul;
    }
    if (btnStartText) {
        const durasiDetik = CONFIG.durasiRollDetik ? Math.round(CONFIG.durasiRollDetik / 1000) : null;
        btnStartText.innerText = durasiDetik ? `MULAI UNDIAN (${durasiDetik}s)` : 'MULAI UNDIAN';
    }
}

// Tambah Peserta Satuan
function tambahPeserta() {
    const input = document.getElementById('inputNamaSatuan');
    if (!input) return;
    const nama = input.value.trim();

    if (!nama) return;

    daftarPeserta.push({
        id: Date.now() + Math.random(),
        nama: nama,
        status: 'aktif'
    });

    input.value = '';
    simpanKeLocalStorage();
    renderUI();
    input.focus();
}

// Tambah via Enter key
document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('inputNamaSatuan');
    if (input) {
        input.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                tambahPeserta();
            }
        });
    }
});

// Hapus Peserta dari Daftar
function hapusPeserta(id) {
    daftarPeserta = daftarPeserta.filter((p) => p.id !== id);
    simpanKeLocalStorage();
    renderUI();
}

// MULAI ACAK (TONE MENEGANGKAN TAPI ASIK)
function mulaiAcak() {
    const pesertaAktif = daftarPeserta.filter((p) => p.status === 'aktif');

    if (pesertaAktif.length === 0) {
        alert('Tidak ada peserta aktif yang tersisa untuk diundi!');
        return;
    }

    if (sedangAcak) return;
    sedangAcak = true;

    const btnStart = document.getElementById('btnStart');
    if (btnStart) {
        btnStart.disabled = true;
        btnStart.classList.add('opacity-40', 'cursor-not-allowed');
    }

    const statusText = document.getElementById('statusText');
    const statusDesc = document.getElementById('statusDesc');
    const statusCard = document.getElementById('statusCard');

    if (statusCard) {
        statusCard.className =
            'relative overflow-hidden rounded-xl border-2 p-5 transition-all duration-200 bg-[#2d1829]/70 border-[#ff2e54] shadow-[4px_4px_0px_#ffe600,8px_8px_0px_#090712]';
    }
    if (statusDesc) {
        statusDesc.innerText = 'ドキドキ... Mengacak nama secara adil & tegang!';
    }

    // Interval Animasi Acak (Mengambil dari daftar peserta aktif secara real-time)
    intervalId = setInterval(() => {
        const currentAktif = daftarPeserta.filter((p) => p.status === 'aktif');
        if (currentAktif.length > 0 && statusText) {
            const randomIndex = Math.floor(Math.random() * currentAktif.length);
            statusText.innerText = currentAktif[randomIndex].nama;
            statusText.classList.add('scale-105', 'text-[#ffe600]');
            setTimeout(() => {
                statusText.classList.remove('scale-105', 'text-[#ffe600]');
            }, 55);
        }
    }, 80);

    // Stop Otomatis sesuai Durasi Config
    const waktuDurasi = typeof CONFIG !== 'undefined' && CONFIG.durasiRollDetik ? CONFIG.durasiRollDetik : 20000;
    clearTimeout(autoStopTimeout);
    autoStopTimeout = setTimeout(() => {
        eksekusiPemenang();
    }, waktuDurasi);
}

// Proses Penentuan Pemenang Final (100% AMAN DARI BUG BLOKIR MASSAL)
function eksekusiPemenang() {
    clearInterval(intervalId);
    clearTimeout(autoStopTimeout);
    sedangAcak = false;

    const pesertaAktif = daftarPeserta.filter((p) => p.status === 'aktif');
    if (pesertaAktif.length === 0) return;

    const finalIndex = Math.floor(Math.random() * pesertaAktif.length);
    const pemenangTerpilih = pesertaAktif[finalIndex];

    // UPDATE STATUS AMAN: Hanya ubah status peserta yang ID-nya 100% cocok dengan pemenangTerpilih
    daftarPeserta = daftarPeserta.map((p) => {
        if (p.id === pemenangTerpilih.id) {
            return { ...p, status: 'menang' };
        }
        return p;
    });

    // Masukkan ke riwayat pemenang (Tanpa Jam)
    riwayatPemenang.unshift({
        id: Date.now(),
        nama: pemenangTerpilih.nama
    });

    simpanKeLocalStorage();
    renderUI();

    const statusText = document.getElementById('statusText');
    const statusDesc = document.getElementById('statusDesc');
    const statusCard = document.getElementById('statusCard');

    if (statusText) statusText.innerText = pemenangTerpilih.nama;
    if (statusDesc) statusDesc.innerText = '決定! Selamat! Peserta berhasil terpilih.';
    if (statusCard) {
        statusCard.className =
            'relative overflow-hidden rounded-xl border-2 p-5 transition-all duration-300 bg-[#1e1933]/90 border-[#ffe600] shadow-[4px_4px_0px_#ff2e54,8px_8px_0px_#090712]';
    }

    const btnStart = document.getElementById('btnStart');
    if (btnStart) {
        btnStart.disabled = false;
        btnStart.classList.remove('opacity-40', 'cursor-not-allowed');
    }

    tampilkanModal(pemenangTerpilih.nama);
}

// Reset Khusus Pemenang
function resetPemenangSaja() {
    if (confirm('Reset daftar pemenang dan kembalikan semua ke peserta aktif?')) {
        daftarPeserta = daftarPeserta.map((p) => ({ ...p, status: 'aktif' }));
        riwayatPemenang = [];
        simpanKeLocalStorage();
        renderUI();

        const statusText = document.getElementById('statusText');
        const statusDesc = document.getElementById('statusDesc');
        if (statusText) statusText.innerText = 'Belum Diundi';
        if (statusDesc) statusDesc.innerText = 'Klik Start untuk memulai.';
    }
}

// Render Antarmuka (UI)
function renderUI() {
    const logContainer = document.getElementById('logContainer');
    const riwayatContainer = document.getElementById('riwayatContainer');
    const statTotal = document.getElementById('statTotal');
    const statPemenang = document.getElementById('statPemenang');
    const logCountText = document.getElementById('logCountText');

    const aktifCount = daftarPeserta.filter((p) => p.status === 'aktif').length;
    const menangCount = riwayatPemenang.length;

    if (statTotal) statTotal.innerText = aktifCount;
    if (statPemenang) statPemenang.innerText = menangCount;
    if (logCountText) logCountText.innerText = `${aktifCount} Aktif`;

    if (logContainer) {
        if (daftarPeserta.length === 0) {
            logContainer.innerHTML = `
                <div class="text-center py-12 text-[#c7bfe0]">
                    <i class="fa-solid fa-user-plus text-xl mb-1.5 block opacity-50"></i> Belum ada peserta.
                </div>`;
        } else {
            logContainer.innerHTML = daftarPeserta
                .map(
                    (p) => `
                <div class="flex items-center justify-between bg-[#1b162b]/75 border border-[#fff8e7]/25 px-3 py-2 rounded-xl transition-all">
                    <div class="flex items-center gap-2 truncate">
                        <i class="fa-solid ${
                            p.status === 'menang' ? 'fa-circle-check text-[#ffe600]' : 'fa-user text-[#00f5d4]'
                        } text-[10px]"></i>
                        <span class="${
                            p.status === 'menang' ? 'text-[#c7bfe0]/60 line-through' : 'text-[#fff9ec]'
                        } font-medium truncate">${escapeHtml(p.nama)}</span>
                    </div>
                    <div class="flex items-center gap-2">
                        ${
                            p.status === 'menang'
                                ? '<span class="text-[9px] text-[#161324] font-bold bg-[#ffe600] px-2 py-0.5 rounded border border-[#fff8e7]">Menang</span>'
                                : ''
                        }
                        <button type="button" onclick="hapusPeserta(${Number(p.id)})" class="text-[#c7bfe0] hover:text-[#ff2e54] transition-colors p-1" title="Hapus">
                            <i class="fa-solid fa-xmark text-xs"></i>
                        </button>
                    </div>
                </div>
            `
                )
                .join('');
        }
    }

    if (riwayatContainer) {
        if (riwayatPemenang.length === 0) {
            riwayatContainer.innerHTML = `
                <div class="text-center py-12 text-[#c7bfe0]">
                    <i class="fa-solid fa-trophy text-xl mb-1.5 block opacity-50"></i> Belum ada pemenang.
                </div>`;
        } else {
            riwayatContainer.innerHTML = riwayatPemenang
                .map(
                    (item, index) => `
                <div class="flex items-center justify-between bg-[#1b162b]/75 border border-[#fff8e7]/25 px-3 py-2 rounded-xl">
                    <div class="flex items-center gap-2.5 truncate">
                        <span class="w-5 h-5 rounded-lg bg-[#ff2e54] text-[#fff9ec] flex items-center justify-center font-bold text-[10px] border border-[#fff8e7] shrink-0">${
                            index + 1
                        }</span>
                        <span class="text-[#fff9ec] font-medium truncate">${escapeHtml(item.nama)}</span>
                    </div>
                    <span class="text-[10px] text-[#ffe600] font-bold">Terpilih</span>
                </div>
            `
                )
                .join('');
        }
    }
}

// Modal Kontrol
function tampilkanModal(nama) {
    const modal = document.getElementById('winnerModal');
    const modalWinnerName = document.getElementById('modalWinnerName');
    if (!modal) return;

    if (modalWinnerName) modalWinnerName.innerText = nama;
    modal.classList.remove('hidden');
    setTimeout(() => modal.classList.add('show'), 10);
}

function tutupModal() {
    const modal = document.getElementById('winnerModal');
    if (!modal) return;

    modal.classList.remove('show');
    setTimeout(() => modal.classList.add('hidden'), 300);
}

// LocalStorage Persistence
function simpanKeLocalStorage() {
    localStorage.setItem('roll_peserta', JSON.stringify(daftarPeserta));
    localStorage.setItem('roll_riwayat', JSON.stringify(riwayatPemenang));
}

function muatDariLocalStorage() {
    try {
        const savedPeserta = localStorage.getItem('roll_peserta');
        const savedRiwayat = localStorage.getItem('roll_riwayat');

        if (savedPeserta) {
            const parsed = JSON.parse(savedPeserta);
            if (Array.isArray(parsed)) daftarPeserta = parsed;
        }
        if (savedRiwayat) {
            const parsedRiwayat = JSON.parse(savedRiwayat);
            if (Array.isArray(parsedRiwayat)) riwayatPemenang = parsedRiwayat;
        }
    } catch (err) {
        console.warn('Gagal memuat data localStorage:', err);
    }
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// =========================================================
// NUANSA JEPANG PADA BUTTON, TOGGLE & PARTY POPPER PEMENANG
// Created by Bocah Newbie
// =========================================================

let animePopperEnabled = true;

document.addEventListener('DOMContentLoaded', () => {
    decorateJapaneseButtons();
    injectJapanesePopperToggle();
});

function decorateJapaneseButtons() {
    const startText = document.getElementById('btnStartText');
    if (startText && !startText.dataset.jpDecorated) {
        startText.dataset.jpDecorated = 'true';
    }

    document.querySelectorAll('button').forEach((btn, idx) => {
        if (btn.querySelector('.jp-btn-stamp')) return;
        const stampText = btn.id === 'btnStart'
            ? '勝負!'
            : idx % 2 === 0
                ? '押す'
                : '決定';
        const stamp = document.createElement('span');
        stamp.className = 'jp-btn-stamp';
        stamp.textContent = stampText;
        btn.appendChild(stamp);
    });
}

function injectJapanesePopperToggle() {
    if (document.getElementById('jpPopperToggleWrap')) return;
    const btnStart = document.getElementById('btnStart');
    if (!btnStart || !btnStart.parentElement) return;

    const wrap = document.createElement('div');
    wrap.id = 'jpPopperToggleWrap';
    wrap.className = 'jp-popper-toggle-wrap';
    wrap.innerHTML = `
        <span class="jp-toggle-label">紙吹雪 • PARTY POPPER</span>
        <label class="jp-switch" title="Aktifkan atau matikan party popper pemenang">
            <input type="checkbox" id="jpPopperToggle" checked>
            <span class="jp-switch-track">
                <span class="jp-switch-thumb"></span>
            </span>
            <span class="jp-switch-text" id="jpPopperStatusText">オン • ON</span>
        </label>
    `;

    btnStart.parentElement.insertBefore(wrap, btnStart);

    const toggleInput = document.getElementById('jpPopperToggle');
    const statusLabel = document.getElementById('jpPopperStatusText');
    if (toggleInput) {
        toggleInput.addEventListener('change', (e) => {
            animePopperEnabled = Boolean(e.target.checked);
            if (statusLabel) {
                statusLabel.textContent = animePopperEnabled ? 'オン • ON' : 'オフ • OFF';
            }
        });
    }
}

function launchAnimePartyPopper() {
    if (!animePopperEnabled) return;

    let layer = document.getElementById('jp-party-popper-layer');
    if (!layer) {
        layer = document.createElement('div');
        layer.id = 'jp-party-popper-layer';
        document.body.appendChild(layer);
    }

    const bursts = ['🎉', '🎊', '✨', '★', 'おめでとう!', '当選!'];
    const colors = ['#ffe600', '#ff2e54', '#00f5d4', '#ff70a6', '#fff9ec'];
    const count = 28;

    for (let i = 0; i < count; i++) {
        const piece = document.createElement('span');
        const isFromLeft = i % 2 === 0;
        const symbol = bursts[i % bursts.length];
        const color = colors[i % colors.length];

        piece.className = 'jp-popper-piece';
        piece.textContent = symbol;
        piece.style.color = color;
        piece.style.left = isFromLeft
            ? `${6 + (i % 6) * 4}%`
            : `${70 + (i % 6) * 4}%`;
        piece.style.bottom = `${18 + (i % 5) * 6}%`;
        piece.style.setProperty('--tx', isFromLeft ? `${90 + (i * 11) % 140}px` : `${-(90 + (i * 11) % 140)}px`);
        piece.style.setProperty('--ty', `${-(140 + (i * 19) % 190)}px`);
        piece.style.setProperty('--rot', `${(i % 2 === 0 ? 1 : -1) * (120 + (i * 25) % 240)}deg`);
        piece.style.animationDelay = `${(i % 6) * 35}ms`;

        layer.appendChild(piece);
        setTimeout(() => piece.remove(), 1450);
    }
}

// Kaitkan otomatis saat modal pemenang muncul
const _originalTampilkanModal = typeof tampilkanModal === 'function' ? tampilkanModal : null;
if (_originalTampilkanModal) {
    tampilkanModal = function (nama) {
        _originalTampilkanModal(nama);
        launchAnimePartyPopper();
    };
}
