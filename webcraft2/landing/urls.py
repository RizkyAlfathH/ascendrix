from django.urls import path
from . import views

app_name = 'landing'

urlpatterns = [
    # ── Landing Page ──────────────────────────────────────────
    path('',                  views.index,          name='index'),
    path('tentang/',          views.about,           name='about'),
    path('portofolio/',       views.portfolio,       name='portfolio'),

    # ── Order & Komentar ──────────────────────────────────────
    path('order/',            views.kirim_order,    name='kirim_order'),
    path('komentar/kirim/',   views.kirim_komentar, name='kirim_komentar'),
    path('komentar/list/',    views.get_komentar,   name='get_komentar'),

    # ── Dashboard Admin ───────────────────────────────────────
    path('dashboard/',        views.dashboard,      name='dashboard'),
    path('dashboard/orders/', views.dash_orders,    name='dash_orders'),
    path('dashboard/update/', views.dash_update,    name='dash_update'),
]
