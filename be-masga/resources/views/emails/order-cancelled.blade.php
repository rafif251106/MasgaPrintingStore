<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pesanan Dibatalkan - Masga Printing Store</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #334155; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e2e8f0; }
        .header { background: linear-gradient(135deg, #dc2626 0%, #ef4444 100%); padding: 32px 24px; text-align: center; color: #ffffff; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 800; }
        .content { padding: 32px 24px; }
        .alert-box { background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; border-radius: 8px; margin-bottom: 24px; font-size: 13px; color: #991b1b; }
        .footer { background-color: #f8fafc; padding: 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Pesanan Dibatalkan</h1>
        </div>
        <div class="content">
            <p style="font-size: 14px; line-height: 1.6;">
                Halo <strong>{{ $order->user?->name ?? 'Pelanggan' }}</strong>, pesanan dengan nomor <strong>{{ $order->order_number }}</strong> telah dibatalkan.
            </p>

            <div class="alert-box">
                <p style="margin: 0;"><strong>Penyebab:</strong> {{ $reason ?? 'Melewati batas waktu pembayaran (Auto-Cancel oleh sistem).' }}</p>
                <p style="margin: 4px 0 0; font-size: 11px; opacity: 0.85;">Dibatalkan oleh: <strong>{{ strtoupper($order->cancelled_by ?? 'SISTEM') }}</strong> pada {{ $order->cancelled_at?->format('d M Y, H:i') ?? now()->format('d M Y, H:i') }} WIB.</p>
            </div>

            <p style="font-size: 13px; color: #64748b; line-height: 1.5;">
                Jika Anda masih berminat untuk mencetak stiker pesanan ini, Anda dapat melakukan pemesanan ulang melalui katalog Masga Printing Store kapan saja.
            </p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Masga Printing Store · Solusi Percetakan Stiker Berkualitas</p>
        </div>
    </div>
</body>
</html>
