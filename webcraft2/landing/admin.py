from django.contrib import admin
from django.utils.html import format_html
from .models import Order, Comment


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display  = ('id', 'nama', 'email', 'wa_link', 'layanan_badge', 'status_badge', 'created_at')
    list_filter   = ('status', 'layanan', 'created_at')
    search_fields = ('nama', 'email', 'whatsapp')
    readonly_fields = ('created_at', 'updated_at')
    list_per_page = 25
    ordering      = ('-created_at',)

    fieldsets = (
        ('📋 Data Klien', {
            'fields': ('nama', 'email', 'whatsapp')
        }),
        ('🛒 Detail Pesanan', {
            'fields': ('layanan', 'deskripsi')
        }),
        ('⚙️ Status & Catatan', {
            'fields': ('status', 'catatan_admin')
        }),
        ('🕐 Waktu', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def wa_link(self, obj):
        return format_html(
            '<a href="{}" target="_blank" style="color:#25d366;font-weight:bold;">📱 {}</a>',
            obj.get_whatsapp_link(),
            obj.whatsapp
        )
    wa_link.short_description = 'WhatsApp'

    def layanan_badge(self, obj):
        colors = {
            'landing':    '#3b82f6',
            'bisnis':     '#8b5cf6',
            'ecommerce':  '#10b981',
            'pwa':        '#f59e0b',
            'redesign':   '#ef4444',
            'maintenance':'#6b7280',
        }
        color = colors.get(obj.layanan, '#999')
        return format_html(
            '<span style="background:{};color:white;padding:3px 10px;border-radius:12px;font-size:0.8em;">{}</span>',
            color, obj.get_layanan_display()
        )
    layanan_badge.short_description = 'Layanan'

    def status_badge(self, obj):
        colors = {
            'baru':       ('#fbbf24', '#000'),
            'diproses':   ('#3b82f6', '#fff'),
            'menunggu':   ('#8b5cf6', '#fff'),
            'dikerjakan': ('#10b981', '#fff'),
            'selesai':    ('#059669', '#fff'),
            'batal':      ('#ef4444', '#fff'),
        }
        bg, fg = colors.get(obj.status, ('#999', '#fff'))
        return format_html(
            '<span style="background:{};color:{};padding:3px 10px;border-radius:12px;font-size:0.8em;font-weight:600;">{}</span>',
            bg, fg, obj.get_status_display()
        )
    status_badge.short_description = 'Status'

    # Aksi cepat untuk update status massal
    actions = ['tandai_diproses', 'tandai_selesai', 'tandai_batal']

    def tandai_diproses(self, request, queryset):
        updated = queryset.update(status='diproses')
        self.message_user(request, f'{updated} order ditandai sebagai Sedang Diproses.')
    tandai_diproses.short_description = '→ Tandai: Sedang Diproses'

    def tandai_selesai(self, request, queryset):
        updated = queryset.update(status='selesai')
        self.message_user(request, f'{updated} order ditandai sebagai Selesai.')
    tandai_selesai.short_description = '✓ Tandai: Selesai'

    def tandai_batal(self, request, queryset):
        updated = queryset.update(status='batal')
        self.message_user(request, f'{updated} order ditandai sebagai Dibatalkan.')
    tandai_batal.short_description = '✗ Tandai: Dibatalkan'


@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display  = ('nama', 'preview_isi', 'bintang_display', 'disetujui', 'created_at')
    list_filter   = ('disetujui', 'rating', 'created_at')
    search_fields = ('nama', 'isi')
    list_editable = ('disetujui',)  # Bisa approve langsung dari list view!
    list_per_page = 30
    ordering      = ('-created_at',)

    actions = ['approve_komentar', 'reject_komentar']

    def preview_isi(self, obj):
        return obj.isi[:80] + ('...' if len(obj.isi) > 80 else '')
    preview_isi.short_description = 'Komentar'

    def bintang_display(self, obj):
        return format_html(
            '<span style="color:#f59e0b;font-size:1.1em;">{}</span>',
            obj.get_stars()
        )
    bintang_display.short_description = 'Rating'

    def approve_komentar(self, request, queryset):
        updated = queryset.update(disetujui=True)
        self.message_user(request, f'{updated} komentar disetujui dan tampil di halaman.')
    approve_komentar.short_description = '✓ Setujui & Tampilkan'

    def reject_komentar(self, request, queryset):
        updated = queryset.update(disetujui=False)
        self.message_user(request, f'{updated} komentar disembunyikan.')
    reject_komentar.short_description = '✗ Sembunyikan'


# Customize admin site header
admin.site.site_header  = '⚡ WebCraft Studio — Admin Panel'
admin.site.site_title   = 'WebCraft Admin'
admin.site.index_title  = 'Dashboard Kelola Website'
