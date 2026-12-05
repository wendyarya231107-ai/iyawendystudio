/* =========================================
   iyawendystudio — script.js
   ========================================= */
'use strict';

/* ---------- PENGATURAN (ubah di sini) ---------- */
const CONFIG = {
  brandName: 'iyawendystudio',
  waNumber: '6285121405949',   // GANTI dengan nomor WhatsApp: awali 62, tanpa 0 dan tanpa +
  waGreeting: 'Halo iyawendystudio, saya ingin konsultasi pembuatan website.'
};

/* ---------- FUNGSI BANTU ---------- */
const $  = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

function buildWaLink(message) {
  const number = String(CONFIG.waNumber).replace(/\D/g, '');   // hanya angka
  return 'https://wa.me/' + number + '?text=' + encodeURIComponent(message);
}

/* =========================================
   1. NAVBAR & MENU MOBILE
   ========================================= */
const navbar = $('#navbar');
const navToggle = $('#navToggle');
const nav = $('#nav');

function setNav(open) {
  if (!nav || !navToggle) return;
  nav.classList.toggle('open', open);
  navToggle.classList.toggle('active', open);
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
  document.body.classList.toggle('no-scroll', open);
}

if (navToggle && nav) {
  navToggle.addEventListener('click', () => setNav(!nav.classList.contains('open')));

  // Menu tertutup otomatis setelah link atau tombol di dalamnya ditekan
  $$('a', nav).forEach((link) => link.addEventListener('click', () => setNav(false)));
}

window.addEventListener('resize', () => {
  if (window.innerWidth >= 900) setNav(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setNav(false);
});

// Navbar menjadi gelap saat halaman di-scroll
function handleScroll() {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 40);
}
window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

/* =========================================
   2. MENANDAI MENU AKTIF SAAT SCROLL
   ========================================= */
const navLinks = $$('.nav-link');
const sections = $$('main section[id]');

// Bagian "proses" tidak punya link sendiri, jadi ikut menandai "Tentang"
const sectionToLink = { proses: 'tentang' };

function setActiveLink(sectionId) {
  const target = sectionToLink[sectionId] || sectionId;
  navLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === '#' + target;
    link.classList.toggle('active', isActive);
    if (isActive) {
      link.setAttribute('aria-current', 'true');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

if ('IntersectionObserver' in window && sections.length) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActiveLink(entry.target.id);
    });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach((section) => spy.observe(section));
}

/* =========================================
   3. ANIMASI MUNCUL SAAT SCROLL
   ========================================= */
const revealItems = $$('.reveal');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((el) => revealObserver.observe(el));
} else {
  // Browser lama: langsung tampilkan semuanya
  revealItems.forEach((el) => el.classList.add('visible'));
}

/* =========================================
   4. TOMBOL WHATSAPP
   ========================================= */
$$('[data-wa]').forEach((link) => {
  link.href = buildWaLink(CONFIG.waGreeting);
  link.target = '_blank';
  link.rel = 'noopener';
});

/* =========================================
   5. TOMBOL "TANYA LAYANAN INI"
   Memilih layanan di formulir, lalu halaman
   berpindah ke bagian kontak.
   ========================================= */
const serviceSelect = $('#service');

$$('[data-service]').forEach((link) => {
  link.addEventListener('click', () => {
    if (serviceSelect) serviceSelect.value = link.dataset.service;
  });
});

/* =========================================
   6. FORMULIR KONTAK (dikirim lewat WhatsApp)
   ========================================= */
const form = $('#contactForm');

if (form) {
  const nameInput = $('#name');
  const businessInput = $('#business');
  const messageInput = $('#message');
  const status = $('#formStatus');

  function setError(input, message) {
    const errorEl = $('#' + input.id + '-error');
    input.classList.toggle('invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (errorEl) errorEl.textContent = message;
  }

  function validate() {
    let firstInvalid = null;

    if (nameInput.value.trim().length < 2) {
      setError(nameInput, 'Mohon isi nama kamu.');
      firstInvalid = firstInvalid || nameInput;
    } else {
      setError(nameInput, '');
    }

    if (messageInput.value.trim().length < 10) {
      setError(messageInput, 'Pesan minimal 10 karakter.');
      firstInvalid = firstInvalid || messageInput;
    } else {
      setError(messageInput, '');
    }

    return firstInvalid;
  }

  // Hapus pesan error saat pengguna mulai memperbaiki isian
  [nameInput, messageInput].forEach((input) => {
    input.addEventListener('input', () => {
      if (input.classList.contains('invalid')) setError(input, '');
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (status) status.textContent = '';

    const firstInvalid = validate();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const lines = [
      'Halo ' + CONFIG.brandName + ', saya ingin konsultasi.',
      '',
      'Nama: ' + nameInput.value.trim()
    ];
    if (businessInput.value.trim()) lines.push('Bisnis: ' + businessInput.value.trim());
    lines.push('Layanan: ' + serviceSelect.value);
    lines.push('', 'Pesan:', messageInput.value.trim());

    const url = buildWaLink(lines.join('\n'));
    const win = window.open(url, '_blank');

    if (win) {
      win.opener = null;
      if (status) status.textContent = 'Membuka WhatsApp…';
    } else {
      // Jika pop-up diblokir, buka di tab yang sama
      window.location.href = url;
    }
  });
}

/* =========================================
   7. LAIN-LAIN
   ========================================= */
// Tahun otomatis di footer
const yearEl = $('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Jika gambar gagal dimuat, tampilkan latar cadangan agar layout tidak rusak
function markBrokenImage(img) {
  if (img.parentElement) img.parentElement.classList.add('img-failed');
}
$$('img').forEach((img) => {
  if (img.complete && img.naturalWidth === 0) markBrokenImage(img);
  img.addEventListener('error', () => markBrokenImage(img));
});
