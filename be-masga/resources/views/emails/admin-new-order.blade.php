<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pesanan Baru Masuk - Admin Office MSGA</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #334155; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e2e8f0; }
        .header { background: #0f172a; padding: 24px; text-align: center; color: #ffffff; }
        .header h1 { margin: 0; font-size: 20px; font-weight: 800; }
        .content { padding: 24px; }
        .footer { background-color: #f8fafc; padding: 16px; text-align: center; font-size: 11px; color: #94a3b8; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Notifikasi Pesanan Baru (Office MSGA)</h1>
        </div>
        <div class="content">
            <p style="font-size: 14px;">Terdapat pesanan cetak stiker baru yang masuk:</p>
            <table style="width: 100%; font-size: 13px; margin-bottom: 20px;">
                <tr>
                    <td style="color: #64748b; padding: 4px 0;">Nomor Order:</td>
                    <td style="font-weight: 700; text-align: right;">{{ $order->order_number }}</td>
                </tr>
                <tr>
                    <td style="color: #64748b; padding: 4px 0;">Pelanggan:</td>
                    <td style="font-weight: 600; text-align: right;">{{ $order->user?->name }} ({{ $order->user?->email }})</td>
                </tr>
                <tr>
                    <td style="color: #64748b; padding: 4px 0;">Total Tagihan:</td>
                    <td style="font-weight: 700; text-align: right; color: #4f46e5;">Rp {{ number_format((float) $order->grand_total, 0, ',', '.') }}</td>
                </tr>
                <tr>
                    <td style="color: #64748b; padding: 4px 0;">Status Pembayaran:</td>
                    <td style="font-weight: 600; text-align: right;">{{ strtoupper($order->status) }}</td>
                </tr>
            </table>

            <p style="font-size: 12px; color: #64748b;">Silakan pantau dan kelola antrean cetak melalui panel pengelola toko.</p>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Masga Printing Store Internal Notification</p>
        </div>
    </div>
</body>
</html>
