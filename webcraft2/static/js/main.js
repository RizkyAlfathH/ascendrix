/* ============================================================
   main.js — WebCraft Studio
   Cursor, stats counter, scroll reveal, form AJAX handlers
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {

  // ── Custom Cursor ──────────────────────────────────────────
  const cursorDot   = document.getElementById('cursor');
  const cursorTrail = document.getElementById('cursorTrail');

  if (cursorDot && cursorTrail) {
    let mouseX = 0, mouseY = 0;
    let trailX = 0, trailY = 0;

    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      cursorDot.style.left = mouseX - 6 + 'px';
      cursorDot.style.top  = mouseY - 6 + 'px';
    });

    // Trail with lerp
    function trailLoop() {
      trailX += (mouseX - trailX) * 0.12;
      trailY += (mouseY - trailY) * 0.12;
      cursorTrail.style.left = trailX - 18 + 'px';
      cursorTrail.style.top  = trailY - 18 + 'px';
      requestAnimationFrame(trailLoop);
    }
    trailLoop();

    // Scale cursor on hoverable elements
    document.querySelectorAll('a, button, .service-card, .testi-card').forEach(el => {
      el.addEventListener('mouseenter', () => cursorDot.style.transform = 'scale(2.5)');
      el.addEventListener('mouseleave', () => cursorDot.style.transform = 'scale(1)');
    });
  }

  // ── Navbar shrink on scroll ────────────────────────────────
  const nav = document.querySelector('nav');
  window.addEventListener('scroll', () => {
    nav && nav.classList.toggle('scrolled', window.scrollY > 50);
  });

  // ── Stats Counter ──────────────────────────────────────────
  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    let current  = 0;
    const step   = target / 60;
    const timer  = setInterval(() => {
      current += step;
      if (current >= target) {
        el.textContent = target + suffix;
        clearInterval(timer);
      } else {
        el.textContent = Math.floor(current) + suffix;
      }
    }, 20);
  }

  const statsSection = document.querySelector('.stats');
  if (statsSection) {
    const statsObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          document.querySelectorAll('[data-target]').forEach(animateCounter);
          statsObserver.disconnect();
        }
      });
    }, { threshold: 0.3 });
    statsObserver.observe(statsSection);
  }

  // ── Scroll Reveal ──────────────────────────────────────────
  const fadeEls = document.querySelectorAll('.fade-in');
  if (fadeEls.length) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger delay based on position in row (max 4 per row)
          const siblings = Array.from(entry.target.parentElement.children);
          const idx      = siblings.indexOf(entry.target) % 4;
          setTimeout(() => entry.target.classList.add('visible'), idx * 80);
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    fadeEls.forEach(el => revealObserver.observe(el));
  }

  // ── Auto-hide Django flash messages ───────────────────────
  setTimeout(() => {
    document.querySelectorAll('.django-messages .msg').forEach(m => {
      m.style.opacity = '0';
    });
  }, 5000);

});

// ── CSRF Helper ───────────────────────────────────────────────
function getCsrfToken() {
  const cookie = document.cookie.split(';').find(c => c.trim().startsWith('csrftoken='));
  return cookie ? decodeURIComponent(cookie.split('=')[1]) : '';
}

// ── Notification Toast ────────────────────────────────────────
function showNotif(title, text, success = true) {
  const notif = document.getElementById('notification');
  if (!notif) return;
  document.getElementById('notif-title').textContent = title;
  document.getElementById('notif-text').textContent  = text;
  notif.style.borderColor = success ? 'var(--accent)' : '#ef4444';
  notif.classList.add('show');
  setTimeout(() => notif.classList.remove('show'), 4500);
}

// ── Submit Order Form (AJAX) ──────────────────────────────────

// ⚠️ GANTI dengan nomor WhatsApp admin kalian (format: 62xxx tanpa + atau spasi)
const ADMIN_WA_NUMBER = '6282115700877';

// Label layanan untuk pesan WA
const LAYANAN_LABEL = {
  landing:     'Landing Page — Rp 1.5jt',
  bisnis:      'Website Bisnis — Rp 3.5jt',
  ecommerce:   'Toko Online — Rp 7jt',
  pwa:         'Progressive Web App — Rp 12jt',
  redesign:    'Redesign Website — Rp 2.5jt',
  maintenance: 'Maintenance — Rp 500rb/bln',
};

function bukaWaAdmin(orderId, nama, email, wa, layanan, desc) {
  const labelLayanan = LAYANAN_LABEL[layanan] || layanan;
  const deskripsi    = desc ? `\nDeskripsi : ${desc}` : '';

  const pesan =
`Halo, ada order masuk nih!

Detail Pesanan
--------------
Order ID : #${orderId}
Nama     : ${nama}
Email    : ${email}
WhatsApp : ${wa}
Layanan  : ${labelLayanan}${deskripsi}

Segera follow up ya!
> Ascendrix Studio`;

  const url = `https://wa.me/${ADMIN_WA_NUMBER}?text=${encodeURIComponent(pesan)}`;
  window.open(url, '_blank');
}

async function submitOrder() {
  const nama    = document.getElementById('o-nama').value.trim();
  const email   = document.getElementById('o-email').value.trim();
  const wa      = document.getElementById('o-wa').value.trim();
  const layanan = document.getElementById('o-layanan').value;
  const desc    = document.getElementById('o-desc').value.trim();

  if (!nama || !email || !wa || !layanan) {
    showNotif('Data belum lengkap!', 'Mohon isi semua field yang wajib (*).', false);
    return;
  }

  const btn = document.getElementById('order-btn');
  if (btn) { btn.textContent = 'Mengirim...'; btn.disabled = true; }

  const body = new URLSearchParams({ nama, email, whatsapp: wa, layanan, deskripsi: desc });

  try {
    const res  = await fetch(ORDER_URL, {
      method: 'POST',
      body: body,
      headers: { 'X-CSRFToken': getCsrfToken() },
    });
    const data = await res.json();

    if (data.success) {
      // Tampilkan notif sukses
      showNotif('Pesanan dikirim! 🚀', 'Sebentar lagi kamu diarahkan ke WhatsApp kami...', true);

      // Bersihkan form
      ['o-nama','o-email','o-wa','o-desc'].forEach(id => document.getElementById(id).value = '');
      document.getElementById('o-layanan').value = '';

      // Buka WA admin setelah 1.5 detik (biar notif kebaca dulu)
      setTimeout(() => {
        bukaWaAdmin(data.order_id, nama, email, wa, layanan, desc);
      }, 1500);

    } else {
      const errMsg = data.errors ? data.errors.join(' ') : data.message;
      showNotif('Gagal kirim!', errMsg, false);
    }
  } catch (err) {
    showNotif('Koneksi error!', 'Coba lagi dalam beberapa saat.', false);
  } finally {
    if (btn) { btn.textContent = 'Kirim Pesanan 🚀'; btn.disabled = false; }
  }
}

// ── Submit Komentar Form (AJAX) ───────────────────────────────
async function submitKomentar() {
  const nama   = document.getElementById('c-nama').value.trim();
  const isi    = document.getElementById('c-isi').value.trim();
  const rating = document.getElementById('c-rating').value;

  if (!nama || !isi) {
    showNotif('Oops!', 'Isi nama dan komentar dulu ya 😊', false);
    return;
  }

  const btn = document.getElementById('comment-btn');
  if (btn) { btn.textContent = 'Mengirim...'; btn.disabled = true; }

  const body = new URLSearchParams({ nama, isi, rating });

  try {
    const res  = await fetch(COMMENT_URL, {
      method: 'POST',
      body: body,
      headers: { 'X-CSRFToken': getCsrfToken() },
    });
    const data = await res.json();

    if (data.success) {
      showNotif('Komentar terkirim! 🎉', data.message, true);
      document.getElementById('c-nama').value = '';
      document.getElementById('c-isi').value  = '';
    } else {
      showNotif('Gagal!', data.message, false);
    }
  } catch (err) {
    showNotif('Koneksi error!', 'Coba lagi dalam beberapa saat.', false);
  } finally {
    if (btn) { btn.textContent = 'Kirim Komentar'; btn.disabled = false; }
  }
}