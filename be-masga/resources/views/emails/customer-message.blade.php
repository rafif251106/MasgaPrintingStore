<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $subjectLine ?? 'Pesan dari Masga Printing Store' }}</title>
    <style>
        body { margin: 0; padding: 24px; background: #f8fafc; color: #0f172a; font-family: Arial, sans-serif; }
        .card { max-width: 600px; margin: 0 auto; overflow: hidden; border: 1px solid #e2e8f0; border-radius: 12px; background: #fff; }
        .header { padding: 20px 24px; background: #1677ff; color: #fff; font-size: 18px; font-weight: 600; }
        .content { padding: 24px; font-size: 14px; line-height: 1.7; }
        .order { margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; color: #64748b; font-size: 12px; }
    </style>
</head>
<body>
    <main class="card">
        <header class="header">Masga Printing Store</header>
        <section class="content">
            <p>Halo {{ $customerName }},</p>
            <p>{!! nl2br(e($messageBody)) !!}</p>
            <p>Salam,<br>Masga Printing Store</p>
            <p class="order">Pesan ini terkait pesanan {{ $orderNumber }}.</p>
        </section>
    </main>
</body>
</html>
