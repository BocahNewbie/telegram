// ==========================================
// SISTEM ACAK NAMA - LOGIKA UTAMA (ANIME HAND DRAWN)
// Created by Bocah Newbie
// ==========================================

let daftarPeserta = [];
let riwayatPemenang = [];
let intervalId = null;
let autoStopTimeout = null;
let sedangAcak = false;
let animePopperEnabled = true;
let animeAudioCtx = null;

window.onload = function () {
    TerapkanKonfigurasi();
    muatDariLocalStorage();
    renderUI();
    decorateJapaneseHeaderAndButtons();
    injectJapanesePopperToggle();
    injectAnimeResetModal();
};

// Terapkan Config Teks ke HTML
function TerapkanKonfigurasi() {
    if (typeof CONFIG === 'undefined') return;

    const headerTitle = document.getElementById('headerTitle');
    const headerSub = document.getElementById('headerSub');
    const btnStartText = document.getElementById('btnStartText');

    if (headerTitle) {
        headerTitle.innerHTML = `
            <span class="w-2.5 h-2.5 rounded-full bg-[#ff2e54] shadow-[0_0_10px_rgba(255,46,84,0.8)] shrink-0"></span>
            <span>${escapeHtml(CONFIG.namaAplikasi || 'ROLL THE NAME')} BY ${escapeHtml(CONFIG.pemilikBrand || 'BOCAH NEWBIE')}</span>
            <span class="jp-title-badge">勝負 • 抽選</span>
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

// Dekorasi Judul Panel & Tombol (Tidak Menumpuk di Reset)
function decorateJapaneseHeaderAndButtons() {
    document.querySelectorAll('h2').forEach((h2, idx) => {
        if (h2.id === 'modalWinnerName' || h2.querySelector('.jp-title-badge')) return;
        const badge = document.createElement('span');
        badge.className = 'jp-title-badge';
        badge.textContent = idx === 0 ? 'ドキドキ' : '決定!';
        h2.appendChild(badge);
    });

    document.querySelectorAll('button').forEach((btn, idx) => {
        if (btn.classList.contains('anime-clean-btn') || btn.querySelector('.jp-btn-stamp')) return;
        const stamp = document.createElement('span');
        stamp.className = 'jp-btn-stamp';
        stamp.textContent = btn.id === 'btnStart' ? '挑戦!' : idx % 2 === 0 ? '押す' : '決定';
        btn.appendChild(stamp);
    });
}

// Toggle Party Popper & Suara Perayaan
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

// Popup Konfirmasi Reset Bernuansa Anime
function injectAnimeResetModal() {
    if (document.getElementById('animeResetModal')) return;

    const modal = document.createElement('div');
    modal.id = 'animeResetModal';
    modal.innerHTML = `
        <div class="anime-reset-card" role="dialog" aria-modal="true" aria-labelledby="animeResetTitle">
            <span class="anime-reset-tag">リセット • 確認</span>
            <h3 id="animeResetTitle" class="text-xl font-extrabold text-[#ffe600]">Reset Daftar Pemenang?</h3>
            <p class="text-xs text-[#c7bfe0] mt-1.5 leading-relaxed">
                Semua riwayat pemenang akan dihapus dan seluruh peserta kembali berstatus <strong class="text-[#00f5d4]">Aktif</strong>.
            </p>
            <div class="anime-reset-actions">
                <button type="button" id="btnCancelReset" class="anime-clean-btn cancel">Batal</button>
                <button type="button" id="btnConfirmReset" class="anime-clean-btn confirm">Ya, Reset!</button>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('btnCancelReset')?.addEventListener('click', tutupModalReset);
    document.getElementById('btnConfirmReset')?.addEventListener('click', () => {
        jalankanResetPemenang();
        tutupModalReset();
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) tutupModalReset();
    });
}

function resetPemenangSaja() {
    injectAnimeResetModal();
    const modal = document.getElementById('animeResetModal');
    if (modal) modal.classList.add('active');
}

function tutupModalReset() {
    const modal = document.getElementById('animeResetModal');
    if (modal) modal.classList.remove('active');
}

function jalankanResetPemenang() {
    daftarPeserta = daftarPeserta.map((p) => ({ ...p, status: 'aktif' }));
    riwayatPemenang = [];
    simpanKeLocalStorage();
    renderUI();

    const statusText = document.getElementById('statusText');
    const statusDesc = document.getElementById('statusDesc');
    if (statusText) statusText.innerText = 'Belum Diundi';
    if (statusDesc) statusDesc.innerText = 'Klik Start untuk memulai.';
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
            'relative overflow-hidden rounded-xl border-2 p-5 transition-all duration-200 bg-[#2d1829]/85 border-[#ff2e54] shadow-[4px_4px_0px_#ffe600,8px_8px_0px_#090712]';
    }
    if (statusDesc) {
        statusDesc.innerText = 'ドキドキ... Mengacak nama secara adil & tegang!';
    }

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

    const waktuDurasi = typeof CONFIG !== 'undefined' && CONFIG.durasiRollDetik ? CONFIG.durasiRollDetik : 20000;
    clearTimeout(autoStopTimeout);
    autoStopTimeout = setTimeout(() => {
        eksekusiPemenang();
    }, waktuDurasi);
}

// Proses Penentuan Pemenang Final + Popup Nama Pemenang + Party Popper
function eksekusiPemenang() {
    clearInterval(intervalId);
    clearTimeout(autoStopTimeout);
    sedangAcak = false;

    const pesertaAktif = daftarPeserta.filter((p) => p.status === 'aktif');
    if (pesertaAktif.length === 0) return;

    const finalIndex = Math.floor(Math.random() * pesertaAktif.length);
    const pemenangTerpilih = pesertaAktif[finalIndex];

    daftarPeserta = daftarPeserta.map((p) => {
        if (p.id === pemenangTerpilih.id) {
            return { ...p, status: 'menang' };
        }
        return p;
    });

    riwayatPemenang.unshift({
        id: Date.now(),
        nama: pemenangTerpilih.nama
    });

    simpanKeLocalStorage();
    renderUI();

    const statusText = document.getElementById('statusText');
    const statusDesc = document.getElementById('statusDesc');
    const statusCard = document.getElementById('statusCard');

    if (statusText) {
        statusText.innerText = pemenangTerpilih.nama;
        statusText.classList.add('text-[#ffe600]');
    }
    if (statusDesc) {
        statusDesc.innerText = '決定! Selamat! Peserta berhasil terpilih.';
    }
    if (statusCard) {
        statusCard.className =
            'relative overflow-hidden rounded-xl border-2 p-5 transition-all duration-300 bg-[#251b3d] border-[#ffe600] shadow-[5px_5px_0px_#ff2e54,9px_9px_0px_#090712]';
    }

    const btnStart = document.getElementById('btnStart');
    if (btnStart) {
        btnStart.disabled = false;
        btnStart.classList.remove('opacity-40', 'cursor-not-allowed');
    }

    tampilkanModal(pemenangTerpilih.nama);
}

function tampilkanModal(nama) {
    const modal = document.getElementById('winnerModal');
    const modalWinnerName = document.getElementById('modalWinnerName');

    if (modalWinnerName) modalWinnerName.innerText = nama;

    if (modal) {
        modal.classList.remove('hidden');
        requestAnimationFrame(() => modal.classList.add('show'));
    }

    launchAnimePartyPopper();
    playAnimeCelebrationSound();
}

function tutupModal() {
    const modal = document.getElementById('winnerModal');
    if (!modal) return;

    modal.classList.remove('show');
    setTimeout(() => modal.classList.add('hidden'), 280);
}

    const pesertaAktif = daftarPeserta.filter((p) => p.status === 'aktif');
    if (pesertaAktif.length === 0) return;

    const finalIndex = Math.floor(Math.random() * pesertaAktif.length);
    const pemenangTerpilih = pesertaAktif[finalIndex];

    daftarPeserta = daftarPeserta.map((p) => {
        if (p.id === pemenangTerpilih.id) {
            return { ...p, status: 'menang' };
        }
        return p;
    });

    riwayatPemenang.unshift({
        id: Date.now(),
        nama: pemenangTerpilih.nama
    });

    simpanKeLocalStorage();
    renderUI();

    const statusText = document.getElementById('statusText');
    const statusDesc = document.getElementById('statusDesc');
    const statusCard = document.getElementById('statusCard');

    if (statusText) {
        statusText.innerText = pemenangTerpilih.nama;
        statusText.classList.add('text-[#ffe600]');
    }
    if (statusDesc) {
        statusDesc.innerText = '決定! Selamat! Peserta berhasil terpilih.';
    }
    if (statusCard) {
        statusCard.className =
            'relative overflow-hidden rounded-xl border-2 p-5 transition-all duration-300 bg-[#251b3d] border-[#ffe600] shadow-[5px_5px_0px_#ff2e54,9px_9px_0px_#090712]';
    }

    const btnStart = document.getElementById('btnStart');
    if (btnStart) {
        btnStart.disabled = false;
        btnStart.classList.remove('opacity-40', 'cursor-not-allowed');
    }

    // Pastikan modal nama pemenang tidak muncul sebagai popup blokir manual
    const winnerModal = document.getElementById('winnerModal');
    if (winnerModal) {
        winnerModal.classList.remove('show');
        winnerModal.classList.add('hidden');
    }

    launchAnimePartyPopper();
    playAnimeCelebrationSound();
}

// Render Antarmuka (UI) Bernuansa Anime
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
                    <i class="fa-solid fa-user-plus text-xl mb-1.5 block opacity-60 text-[#00f5d4]"></i> Belum ada peserta.
                </div>`;
        } else {
            logContainer.innerHTML = daftarPeserta
                .map((p) => {
                    const isWin = p.status === 'menang';
                    return `
                        <div class="anime-roster-item ${isWin ? 'is-winner' : ''}">
                            <div class="flex items-center gap-2 truncate">
                                <i class="fa-solid ${
                                    isWin ? 'fa-crown text-[#ffe600]' : 'fa-bolt text-[#00f5d4]'
                                } text-[11px] shrink-0"></i>
                                <span class="${
                                    isWin ? 'text-[#c7bfe0]/75 line-through' : 'text-[#fff9ec]'
                                } font-bold truncate">${escapeHtml(p.nama)}</span>
                            </div>
                            <div class="flex items-center gap-1.5 shrink-0">
                                ${isWin ? '<span class="anime-winner-pill">決定 • Menang</span>' : ''}
                                <button type="button" onclick="hapusPeserta(${Number(p.id)})" class="text-[#fff9ec] hover:text-[#ff2e54] px-2 py-0.5 text-xs" title="Hapus">
                                    <i class="fa-solid fa-xmark"></i>
                                </button>
                            </div>
                        </div>
                    `;
                })
                .join('');
        }
    }

    if (riwayatContainer) {
        if (riwayatPemenang.length === 0) {
            riwayatContainer.innerHTML = `
                <div class="text-center py-12 text-[#c7bfe0]">
                    <i class="fa-solid fa-trophy text-xl mb-1.5 block opacity-60 text-[#ffe600]"></i> Belum ada pemenang.
                </div>`;
        } else {
            riwayatContainer.innerHTML = riwayatPemenang
                .map(
                    (item, index) => `
                <div class="anime-history-item">
                    <div class="flex items-center gap-2.5 truncate">
                        <span class="anime-rank-badge">#${index + 1}</span>
                        <span class="text-[#fff9ec] font-bold truncate">${escapeHtml(item.nama)}</span>
                    </div>
                    <span class="anime-winner-pill">★ 当選</span>
                </div>
            `
                )
                .join('');
        }
    }
}

// Party Popper Saat Pemenang Terpilih
function launchAnimePartyPopper() {
    if (!animePopperEnabled) return;

    let layer = document.getElementById('jp-party-popper-layer');
    if (!layer) {
        layer = document.createElement('div');
        layer.id = 'jp-party-popper-layer';
        document.body.appendChild(layer);
    }

    const symbols = ['🎉', '🎊', '✨', '★', '✦', 'おめでとう!', '当選!', '最高!'];
    const colors = ['#ffe600', '#ff2e54', '#00f5d4', '#ff70a6', '#fff9ec'];
    const totalPieces = 56;

    for (let i = 0; i < totalPieces; i++) {
        const piece = document.createElement('span');
        const fromLeft = i % 2 === 0;
        const symbol = symbols[i % symbols.length];
        const color = colors[i % colors.length];

        piece.className = 'jp-popper-piece';
        piece.textContent = symbol;
        piece.style.color = color;
        piece.style.left = fromLeft
            ? `${4 + (i % 8) * 4.5}%`
            : `${62 + (i % 8) * 4.5}%`;
        piece.style.bottom = `${12 + (i % 6) * 8}%`;
        piece.style.setProperty('--tx', fromLeft ? `${75 + (i * 13) % 190}px` : `${-(75 + (i * 13) % 190)}px`);
        piece.style.setProperty('--ty', `${-(150 + (i * 23) % 240)}px`);
        piece.style.setProperty('--rot', `${(i % 2 === 0 ? 1 : -1) * (130 + (i * 29) % 270)}deg`);
        piece.style.animationDelay = `${(i % 9) * 32}ms`;

        layer.appendChild(piece);
        setTimeout(() => piece.remove(), 1650);
    }
}

function getAnimeAudioContext() {
    if (typeof window === 'undefined') return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;

    if (!animeAudioCtx) {
        animeAudioCtx = new AudioContextClass();
    }
    if (animeAudioCtx.state === 'suspended') {
        animeAudioCtx.resume().catch(() => {});
    }
    return animeAudioCtx;
}

function playAnimeCelebrationSound() {
    if (!animePopperEnabled) return;

    try {
        const ctx = getAnimeAudioContext();
        if (!ctx) return;

        const now = ctx.currentTime;

        const popOsc = ctx.createOscillator();
        const popGain = ctx.createGain();
        popOsc.type = 'triangle';
        popOsc.frequency.setValueAtTime(220, now);
        popOsc.frequency.exponentialRampToValueAtTime(660, now + 0.09);

        popGain.gain.setValueAtTime(0.001, now);
        popGain.gain.linearRampToValueAtTime(0.14, now + 0.015);
        popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

        popOsc.connect(popGain);
        popGain.connect(ctx.destination);
        popOsc.start(now);
        popOsc.stop(now + 0.12);

        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
            const startAt = now + 0.07 + idx * 0.075;
            const duration = idx === notes.length - 1 ? 0.34 : 0.14;

            const osc = ctx.createOscillator();
            const gain = ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, startAt);

            gain.gain.setValueAtTime(0.0001, startAt);
            gain.gain.linearRampToValueAtTime(0.11, startAt + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

            osc.connect(gain);
            gain.connect(ctx.destination);

            osc.start(startAt);
            osc.stop(startAt + duration + 0.02);
        });
    } catch (err) {
        console.warn('Efek suara perayaan tidak dapat diputar:', err);
    }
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
