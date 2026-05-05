from django.db import models
from django.utils import timezone


class ServiceChoice(models.TextChoices):
    LANDING    = 'landing',    'Landing Page — Rp 1.5jt'
    BISNIS     = 'bisnis',     'Website Bisnis — Rp 3.5jt'
    ECOMMERCE  = 'ecommerce',  'Toko Online — Rp 7jt'
    PWA        = 'pwa',        'Progressive Web App — Rp 12jt'
    REDESIGN   = 'redesign',   'Redesign Website — Rp 2.5jt'
    MAINTENANCE= 'maintenance','Maintenance — Rp 500rb/bln'


class StatusChoice(models.TextChoices):
    BARU        = 'baru',       'Baru Masuk'
    DIPROSES    = 'diproses',   'Sedang Diproses'
    MENUNGGU    = 'menunggu',   'Menunggu Konfirmasi Klien'
    DIKERJAKAN  = 'dikerjakan', 'Sedang Dikerjakan'
    SELESAI     = 'selesai',    'Selesai'
    BATAL       = 'batal',      'Dibatalkan'


class Order(models.Model):
    """
    Model untuk menyimpan pesanan dari klien.
    Data dari form pemesanan di landing page.
    """
    # Data Klien
    nama        = models.CharField(max_length=150, verbose_name='Nama Lengkap')
    email       = models.EmailField(verbose_name='Email')
    whatsapp    = models.CharField(max_length=20, verbose_name='No. WhatsApp')

    # Detail Pesanan
    layanan     = models.CharField(
        max_length=20,
        choices=ServiceChoice.choices,
        verbose_name='Jenis Layanan'
    )
    deskripsi   = models.TextField(blank=True, verbose_name='Deskripsi Project')

    # Status & Waktu
    status      = models.CharField(
        max_length=20,
        choices=StatusChoice.choices,
        default=StatusChoice.BARU,
        verbose_name='Status'
    )
    catatan_admin = models.TextField(blank=True, verbose_name='Catatan Admin')
    created_at  = models.DateTimeField(default=timezone.now, verbose_name='Tanggal Order')
    updated_at  = models.DateTimeField(auto_now=True, verbose_name='Terakhir Diupdate')

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Order'
        verbose_name_plural = 'Daftar Order'

    def __str__(self):
        return f"[{self.get_status_display()}] {self.nama} — {self.get_layanan_display()}"

    def get_whatsapp_link(self):
        """Generate link WhatsApp langsung ke nomor klien"""
        nomor = self.whatsapp.replace('+', '').replace('-', '').replace(' ', '')
        if nomor.startswith('0'):
            nomor = '62' + nomor[1:]
        return f"https://wa.me/{nomor}"


class Comment(models.Model):
    """
    Model untuk komentar / pertanyaan di landing page.
    Bisa dijadikan juga testimoni setelah diapprove admin.
    """
    nama        = models.CharField(max_length=100, verbose_name='Nama')
    isi         = models.TextField(verbose_name='Komentar')
    disetujui   = models.BooleanField(default=False, verbose_name='Tampilkan di Halaman')
    rating      = models.PositiveSmallIntegerField(
        default=5,
        choices=[(i, f'{i} bintang') for i in range(1, 6)],
        verbose_name='Rating'
    )
    created_at  = models.DateTimeField(default=timezone.now, verbose_name='Tanggal')

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Komentar'
        verbose_name_plural = 'Daftar Komentar'

    def __str__(self):
        status = '✓' if self.disetujui else '⏳'
        return f"{status} {self.nama}: {self.isi[:60]}..."

    def get_stars(self):
        return '★' * self.rating + '☆' * (5 - self.rating)
