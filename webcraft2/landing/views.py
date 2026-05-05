from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.contrib import messages
from django.views.decorators.http import require_POST
from django.views.decorators.csrf import csrf_exempt
import json

from .models import Order, Comment, StatusChoice
from django.contrib.admin.views.decorators import staff_member_required


def index(request):
    """
    Halaman utama landing page.
    Menampilkan komentar yang sudah disetujui admin.
    """
    komentar_list = Comment.objects.filter(disetujui=True).order_by('-created_at')[:10]

    context = {
        'komentar_list': komentar_list,
    }
    return render(request, 'landing/index.html', context)


@require_POST
def kirim_order(request):
    """
    Handle POST dari form pemesanan.
    Simpan ke tabel Order di MySQL.
    """
    nama     = request.POST.get('nama', '').strip()
    email    = request.POST.get('email', '').strip()
    wa       = request.POST.get('whatsapp', '').strip()
    layanan  = request.POST.get('layanan', '').strip()
    deskripsi= request.POST.get('deskripsi', '').strip()

    # Validasi sederhana
    errors = []
    if not nama:     errors.append('Nama wajib diisi.')
    if not email:    errors.append('Email wajib diisi.')
    if not wa:       errors.append('No. WhatsApp wajib diisi.')
    if not layanan:  errors.append('Pilih jenis layanan.')

    if errors:
        return JsonResponse({'success': False, 'errors': errors}, status=400)

    # Simpan ke database
    order = Order.objects.create(
        nama=nama,
        email=email,
        whatsapp=wa,
        layanan=layanan,
        deskripsi=deskripsi,
    )

    return JsonResponse({
        'success': True,
        'message': f'Pesanan #{order.id} berhasil dikirim! Tim kami akan menghubungi kamu segera.',
        'order_id': order.id,
    })


@require_POST
def kirim_komentar(request):
    """
    Handle POST dari form komentar.
    Simpan ke tabel Comment, menunggu persetujuan admin.
    """
    nama   = request.POST.get('nama', '').strip()
    isi    = request.POST.get('isi', '').strip()
    rating = request.POST.get('rating', 5)

    if not nama or not isi:
        return JsonResponse({'success': False, 'message': 'Nama dan komentar wajib diisi.'}, status=400)

    comment = Comment.objects.create(
        nama=nama,
        isi=isi,
        rating=int(rating),
        disetujui=False,  # Harus disetujui admin dulu
    )

    return JsonResponse({
        'success': True,
        'message': 'Komentar kamu berhasil dikirim dan sedang menunggu persetujuan. Makasih! 🎉',
    })


def get_komentar(request):
    """
    API endpoint untuk fetch komentar terbaru (AJAX).
    """
    komentar = Comment.objects.filter(disetujui=True).values(
        'nama', 'isi', 'rating', 'created_at'
    ).order_by('-created_at')[:10]

    data = []
    for k in komentar:
        data.append({
            'nama': k['nama'],
            'isi': k['isi'],
            'rating': k['rating'],
            'bintang': '★' * k['rating'] + '☆' * (5 - k['rating']),
            'tanggal': k['created_at'].strftime('%d %b %Y'),
        })

    return JsonResponse({'komentar': data})

def about(request):
    """Halaman Tentang Kami."""
    return render(request, 'landing/about.html')


def portfolio(request):
    """Halaman Portofolio."""
    return render(request, 'landing/portfolio.html')

# ─────────────────────────────────────────────────────────────
# DASHBOARD VIEWS
# ─────────────────────────────────────────────────────────────

@staff_member_required(login_url='/admin/login/')
def dashboard(request):
    """Halaman utama dashboard admin."""
    return render(request, 'landing/dashboard.html')


@staff_member_required(login_url='/admin/login/')
def dash_orders(request):
    """
    API endpoint: kembalikan semua order dalam format JSON.
    Dipakai oleh dashboard via AJAX.
    """
    orders = Order.objects.all().order_by('-created_at')

    data = []
    for o in orders:
        data.append({
            'id'           : o.id,
            'nama'         : o.nama,
            'email'        : o.email,
            'whatsapp'     : o.whatsapp,
            'layanan'      : o.layanan,
            'deskripsi'    : o.deskripsi,
            'status'       : o.status,
            'catatan_admin': o.catatan_admin,
            'created_at'   : o.created_at.strftime('%d %b %Y, %H:%M'),
        })

    # Stats untuk cards
    stats = {
        'total'     : orders.count(),
        'baru'      : orders.filter(status='baru').count(),
        'diproses'  : orders.filter(status='diproses').count(),
        'menunggu'  : orders.filter(status='menunggu').count(),
        'dikerjakan': orders.filter(status='dikerjakan').count(),
        'selesai'   : orders.filter(status='selesai').count(),
        'batal'     : orders.filter(status='batal').count(),
    }

    return JsonResponse({'orders': data, 'stats': stats})


@staff_member_required(login_url='/admin/login/')
@require_POST
def dash_update(request):
    """
    API endpoint: update status dan catatan order.
    """
    order_id      = request.POST.get('order_id')
    status        = request.POST.get('status')
    catatan_admin = request.POST.get('catatan_admin', '').strip()

    # Validasi status
    valid_statuses = [s[0] for s in StatusChoice.choices]
    if status not in valid_statuses:
        return JsonResponse({'success': False, 'message': 'Status tidak valid.'}, status=400)

    try:
        order               = Order.objects.get(id=order_id)
        order.status        = status
        order.catatan_admin = catatan_admin
        order.save()
        return JsonResponse({'success': True, 'message': 'Status berhasil diperbarui.'})
    except Order.DoesNotExist:
        return JsonResponse({'success': False, 'message': 'Order tidak ditemukan.'}, status=404)
