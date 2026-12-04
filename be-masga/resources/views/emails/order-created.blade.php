<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pesanan Dibuat - Masga Printing Store</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 20px; color: #334155; }
        .container { max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); border: 1px solid #e2e8f0; }
        .header { background: linear-gradient(135deg, #4f46e5 0%, #3b82f6 100%); padding: 32px 24px; text-align: center; color: #ffffff; }
        .header h1 { margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
        .header p { margin: 8px 0 0; font-size: 14px; opacity: 0.9; }
        .content { padding: 32px 24px; }
        .alert-box { background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 16px; border-radius: 8px; margin-bottom: 24px; }
        .alert-box p { margin: 0; font-size: 13px; color: #1e40af; line-height: 1.5; }
        .order-info { margin-bottom: 24px; border-bottom: 1px solid #e2e8f0; padding-bottom: 16px; }
        .order-info table { width: 100%; font-size: 14px; }
        .order-info td { padding: 6px 0; }
        .order-info td.label { color: #64748b; width: 40%; }
        .order-info td.value { font-weight: 600; color: #0f172a; text-align: right; }
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
        .items-table th { background-color: #f1f5f9; padding: 10px 12px; font-size: 12px; text-transform: uppercase; color: #475569; text-align: left; }
        .items-table td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 13px; }
        .items-table td.amount { text-align: right; font-weight: 600; }
        .summary-table { width: 100%; font-size: 14px; margin-bottom: 32px; }
        .summary-table td { padding: 6px 0; }
        .summary-table td.total { font-size: 18px; font-weight: 800; color: #4f46e5; border-top: 2px solid #e2e8f0; padding-top: 12px; }
        .btn { display: inline-block; background-color: #4f46e5; color: #ffffff !important; text-decoration: none; padding: 14px 28px; border-radius: 12px; font-weight: 700; font-size: 14px; text-align: center; }
        .footer { background-color: #f8fafc; padding: 24px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>Pesanan Berhasil Dibuat</h1>
            <p>Terima kasih telah memesan stiker custom di Masga Printing Store</p>
        </div>
        <div class="content">
            <div class="alert-box">
                <p><strong>Batas Waktu Pembayaran:</strong> Selesaikan pembayaran sebelum <strong>{{ $order->expires_at?->format('d M Y, H:i') ?? '24 Jam' }} WIB</strong> agar pesanan Anda tidak dibatalkan otomatis oleh sistem.</p>
            </div>

            <div class="order-info">
                <table>
                    <tr>
                        <td class="label">Nomor Pesanan</td>
                        <td class="value">{{ $order->order_number }}</td>
                    </tr>
                    <tr>
                        <td class="label">Waktu Pemesanan</td>
                        <td class="value">{{ $order->created_at?->format('d M Y, H:i') }} WIB</td>
                    </tr>
                    <tr>
                        <td class="label">Metode Pembayaran</td>
                        <td class="value">{{ strtoupper($order->payment?->method ?? 'QRIS') }}</td>
                    </tr>
                </table>
            </div>

            <h3 style="margin: 0 0 12px; font-size: 15px; color: #0f172a;">Rincian Item Cetak:</h3>
            <table class="items-table">
                <thead>
                    <tr>
                        <th>Item</th>
                        <th style="text-align: center;">Qty</th>
                        <th style="text-align: right;">Total</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($order->items as $item)
                    <tr>
                        <td>
                            <strong>{{ $item->product_name }}</strong><br>
                            <span style="font-size: 11px; color: #64748b;">{{ $item->size_label }}</span>
                        </td>
                        <td style="text-align: center;">{{ $item->quantity }}</td>
                        <td class="amount">Rp {{ number_format((float) $item->subtotal, 0, ',', '.') }}</td>
                    </tr>
                    @endforeach
                </tbody>
            </table>

            <table class="summary-table">
                <tr>
                    <td style="color: #64748b;">Subtotal Produk</td>
                    <td style="text-align: right; font-weight: 600;">Rp {{ number_format((float) $order->subtotal, 0, ',', '.') }}</td>
                </tr>
                @if((float) $order->discount_total > 0)
                <tr>
                    <td style="color: #16a34a;">Potongan Diskon Otomatis</td>
                    <td style="text-align: right; font-weight: 600; color: #16a34a;">-Rp {{ number_format((float) $order->discount_total, 0, ',', '.') }}</td>
                </tr>
                @endif
                <tr>
                    <td style="color: #64748b;">Ongkos Kirim ({{ strtoupper($order->shipment?->courier ?? 'Kurir') }})</td>
                    <td style="text-align: right; font-weight: 600;">Rp {{ number_format((float) $order->shipping_cost, 0, ',', '.') }}</td>
                </tr>
                <tr>
                    <td class="total">Total Tagihan</td>
                    <td class="total" style="text-align: right;">Rp {{ number_format((float) $order->grand_total, 0, ',', '.') }}</td>
                </tr>
            </table>

            <div style="text-align: center; margin-top: 16px;">
                @if($order->payment?->redirect_url)
                <a href="{{ $order->payment->redirect_url }}" class="btn">Bayar Sekarang via Midtrans</a>
                @else
                <p style="font-size: 13px; color: #64748b;">Buka menu riwayat pesanan di akun Anda untuk melanjutkan pembayaran.</p>
                @endif
            </div>
        </div>
        <div class="footer">
            <p>&copy; {{ date('Y') }} Masga Printing Store · Solusi Percetakan Stiker Berkualitas</p>
            <p>Email ini dikirim secara otomatis oleh sistem notifikasi.</p>
        </div>
    </div>
</body>
</html>
