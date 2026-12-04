<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Kode Verifikasi Email</title>
    <style>
        body { margin: 0; padding: 24px; background: #f0f7ff; color: #0f172a; font-family: Arial, sans-serif; }
        .card { max-width: 520px; margin: 0 auto; overflow: hidden; border: 1px solid #e2e8f0; border-radius: 20px; background: #fff; }
        .header { padding: 20px 24px; background: #1677ff; color: #fff; font-size: 18px; font-weight: 700; }
        .content { padding: 24px; font-size: 14px; line-height: 1.7; }
        .code { margin: 24px 0; padding: 18px; border: 1px solid #c5e8ff; border-radius: 14px; background: #eaf4ff; color: #1677ff; text-align: center; font-size: 30px; font-weight: 800; letter-spacing: 10px; }
        .note { color: #64748b; font-size: 12px; }
    </style>
</head>
<body>
    <main class="card">
        <header class="header">Masga Printing Store</header>
        <section class="content">
            <h1 style="margin:0 0 16px;font-size:22px">Verifikasi email</h1>
            <p>Halo {{ $customerName }},</p>
            <p>Gunakan kode berikut untuk memverifikasi alamat email akun Anda:</p>
            <div class="code">{{ $code }}</div>
            <p>Kode berlaku selama 10 menit dan hanya dapat digunakan sekali.</p>
            <p class="note">Jika Anda tidak meminta kode ini, abaikan email ini. Jangan bagikan kode kepada siapa pun.</p>
        </section>
    </main>
</body>
</html>
