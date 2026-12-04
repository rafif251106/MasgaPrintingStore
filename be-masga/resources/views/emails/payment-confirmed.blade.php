<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pembayaran Berhasil - Masga Printing Store</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #334155; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e2e8f0; }
        .header { background: linear-gradient(135deg, #059669 0%, #10b981 100%); padding: 32px 24px; text-align: center; color: #ffffff; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 800; }
        .header p { margin: 8px 0 0; font-size: 14px; opacity: 0.9; }
        .content { padding: 32px 24px; }
        .badge { display: inline-block; background-color: #d1fae5; color: #065f46; font-size: 12px; font-weight: 700; padding: 6px 14px; border-radius: 20px; margin-bottom: 20px; }
        .order-info { margin-bottom: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; }
        .order-info table { width: 100%; font-size: 14px; }
        .order-info td { padding: 6px 0; }
        .order-info td.label { color: #64748b; width: 40%; }
        .order-info td.value { font-weight: 600; color: #0f172a; text-align: right; }
        .footer { background-color: #f8fafc; padding: 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Pembayaran Berhasil</h1>
            <p>Pesanan Anda telah diverifikasi dan siap masuk antrean produksi cetak</p>
        </div>
        <div class="content">
            <div style="text-align: center;">
                <span class="badge">LUNAS / TERBAYAR</span>
            </div>

            <p style="font-size: 14px; line-height: 1.6; margin-bottom: 24px;">
                Halo <strong>{{ $order->user?->name ?? 'Pelanggan Setia' }}</strong>, pembayaran untuk pesanan <strong>{{ $order->order_number }}</strong> sejumlah <strong>Rp {{ number_format((float) $order->grand_total, 0, ',', '.') }}</strong> telah kami terima melalui payment gateway Midtrans.
            </p>

            <div class="order-info">
                <table>
                    <tr>
                        <td class="label">Nomor Pesanan</td>
                        <td class="value">{{ $order->order_number }}</td>
                    </tr>
                    <tr>
                        <td class="label">Waktu Pembayaran</td>
                        <td class="value">{{ $order->paid_at?->format('d M Y, H:i') ?? now()->format('d M Y, H:i') }} WIB</td>
                    </tr>
                    <tr>
                        <td class="label">Metode Pembayaran</td>
                        <td class="value">{{ strtoupper($order->payment?->method ?? 'QRIS') }}</td>
                    </tr>
                    <tr>
                        <td class="label">Alamat Pengiriman</td>
                        <td class="value">{{ $order->shipment?->city ?? 'Tujuan' }} ({{ strtoupper($order->shipment?->courier ?? 'Kurir') }})</td>
                    </tr>
                </table>
            </div>

            <p style="font-size: 13px; color: #64748b; line-height: 1.5;">
                Tim percetakan kami akan memeriksa file desain Anda dan memulai proses laminasi, cetak, serta *die-cut* stiker. Anda akan menerima notifikasi email selanjutnya ketika pesanan selesai dikemas dan diserahkan ke pihak ekspedisi.
            </p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Masga Printing Store · Solusi Percetakan Stiker Berkualitas</p>
        </div>
    </div>
</body>
</html>
