<!doctype html>
<html lang="id">
<body style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,sans-serif;color:#172033;line-height:1.6">
    <main style="max-width:560px;margin:0 auto;padding:28px;background:#fff;border:1px solid #e2e8f0;border-radius:16px">
        <p style="margin:0 0 8px;color:#1677ff;font-size:13px;font-weight:700">MASGA PRINTING STORE</p>
        <h1 style="margin:0 0 16px;font-size:22px">{{ $status === 'selesai' ? 'Pesanan Telah Tiba' : 'Pembaruan Pesanan' }}</h1>
        <p>Halo {{ $order->user?->name ?? 'Pelanggan' }},</p>
        <p>Status pesanan <strong>{{ $order->order_number }}</strong> sekarang <strong>{{ $statusLabel }}</strong>.</p>

        @if($status === 'dikemas')
            <p>Pesanan Anda sedang disiapkan oleh tim Masga Printing Store.</p>
        @elseif($status === 'dikirim')
            <p>Pesanan sudah diserahkan kepada kurir. Gunakan nomor resi berikut untuk memantau pengiriman:</p>
        @elseif($status === 'selesai')
            <p>Pesanan Anda telah dikonfirmasi diterima. Terima kasih telah berbelanja di Masga Printing Store.</p>
        @endif

        @if($order->shipment?->tracking_number)
            <p style="padding:12px 16px;background:#eff6ff;border-radius:10px">Nomor resi: <strong>{{ $order->shipment->tracking_number }}</strong></p>
        @endif

        <p style="margin:24px 0 0;color:#64748b;font-size:13px">Terima kasih,<br>Masga Printing Store</p>
    </main>
</body>
</html>
