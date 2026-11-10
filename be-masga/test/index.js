/**
 * Node.js API Testing Script for Masga Printing Store API
 * 
 * Cara pakai:
 * 1. Pastikan Laravel server berjalan: php artisan serve
 * 2. Jalankan: node test/index.js
 * 
 * Catatan Penting:
 * - Memerlukan Laravel Sanctum (guard "api" di config/auth.php)
 * - Semua uji coba menggunakan Built-in fetch API Node.js 18+
 * - Token dari login akan digunakan untuk endpoint yang membutuhkan autentikasi
 * - Script akan mencari produk dengan template desain, atau upload file desain
 *   untuk uji coba keranjang dengan tipe custom
 */

// Override for a Laravel API running on another host or port.
const BASE_URL = (process.env.API_BASE_URL || 'http://localhost:8000/api').replace(/\/$/, '');

// ─── Fungsi bantu request ───

async function apiPost(path, body, extraHeaders = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', ...extraHeaders },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return { status: res.status, data, raw: text };
}

async function apiGet(path, extraHeaders = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', ...extraHeaders },
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return { status: res.status, data, raw: text };
}

async function apiPut(path, body, extraHeaders = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', ...extraHeaders },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return { status: res.status, data, raw: text };
}

async function apiDelete(path, extraHeaders = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', ...extraHeaders },
  });
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = { raw: text }; }
  return { status: res.status, data, raw: text };
}

let token = null;
let cartItemId = null;
let orderId = null;
let validVariantId = null;
let validTemplateId = null;
let validDesignFileId = null;
let designType = 'template';

// ─── Ambil data produk valid dari katalog ───

async function fetchCatalogData() {
  console.log('\n🔧 Mengambil data katalog untuk uji coba keranjang...');
  const { status, data } = await apiGet('/products');
  console.log(`Status: ${status}`);
  if (status === 200 && data.data && data.data.length > 0) {
    // Cari produk yang memiliki design template
    let productWithTemplate = null;
    for (const product of data.data) {
      const { status: s2, data: d2 } = await apiGet(`/products/${product.id}`);
      if (s2 === 200 && d2.data && d2.data.design_templates && d2.data.design_templates.length > 0) {
        const activeTemplate = d2.data.design_templates.find(t => t.is_active) || d2.data.design_templates[0];
        productWithTemplate = { product, template: activeTemplate };
        break;
      }
    }

    if (productWithTemplate) {
      const { product, template } = productWithTemplate;
      console.log(`Produk dengan template: ${product.name}`);
      
      if (product.variants && product.variants.length > 0) {
        const activeVariant = product.variants.find(v => v.is_active) || product.variants[0];
        validVariantId = activeVariant.id;
        console.log(`Varian: ${activeVariant.size_label} (ID: ${validVariantId}, harga: ${activeVariant.price})`);
      }
      
      validTemplateId = template.id;
      designType = 'template';
      console.log(`Template: ${template.name} (ID: ${validTemplateId})`);
    } else {
      // Tidak ada produk dengan template, gunakan tipe custom
      // Cari variant aktif dari produk pertama
      const product = data.data[0];
      console.log(`Produk: ${product.name} (tidak ada template, akan menggunakan tipe custom)`);
      
      if (product.variants && product.variants.length > 0) {
        const activeVariant = product.variants.find(v => v.is_active) || product.variants[0];
        validVariantId = activeVariant.id;
        console.log(`Varian: ${activeVariant.size_label} (ID: ${validVariantId}, harga: ${activeVariant.price})`);
      }
      
      designType = 'custom';
      console.log('⚠️  Tidak ada template desain. Akan upload file desain untuk tipe custom.');
      
      // Upload file desain dummy untuk tipe custom
      const { status: sUp, data: dUp } = await apiPost('/design-files', {
        original_name: 'design-test.jpg',
        file_path: 'designs/test/design-test.jpg',
        file_type: 'jpg',
        file_size_kb: 500,
      }, { Authorization: `Bearer ${token}` });
      
      if (sUp === 201 && dUp.data) {
        validDesignFileId = dUp.data.id;
        console.log(`File desain diupload (ID: ${validDesignFileId})`);
      } else {
        console.log('⚠️  Gagal upload file desain, uji coba keranjang custom mungkin gagal');
      }
    }
  }
  
  if (!validVariantId) {
    console.log('⚠️  Tidak ada variant yang tersedia di katalog, uji coba keranjang akan dilewati');
  }
}

// ─── Auth Tests ───

async function testRegister() {
  console.log('\n🔧 Register');
  const email = `buyer_${Date.now()}@example.com`;
  const { status, data } = await apiPost('/register', {
    name: 'Pembeli Test',
    email,
    password: 'password123',
    password_confirmation: 'password123',
  });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (data.token) {
    console.log('✅ Register berhasil');
    return { email, token: data.token };
  }
  console.log('❌ Register gagal');
  return null;
}

async function testLogin(email) {
  console.log('\n🔧 Login');
  const { status, data } = await apiPost('/login', { email, password: 'password123' });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (data.token) {
    token = data.token;
    console.log('✅ Login berhasil, token tersimpan');
    return true;
  }
  console.log('❌ Login gagal');
  return false;
}

// ─── Cart Tests ───

async function testCartIndex() {
  console.log('\n🔧 GET /api/cart - Lihat keranjang');
  const { status, data } = await apiGet('/cart', { Authorization: `Bearer ${token}` });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (status === 200) {
    console.log('✅ Lihat keranjang berhasil');
  } else {
    console.log('❌ Lihat keranjang gagal');
  }
}

async function testCartStore() {
  console.log('\n🔧 POST /api/cart - Tambah item keranjang');
  
  if (!validVariantId) {
    console.log('⚠️  Lewati Tambah Item - tidak ada variant yang valid');
    return;
  }
  
  const body = {
    variant_id: validVariantId,
    design_type: designType,
    quantity: 2,
  };
  
  if (designType === 'template' && validTemplateId) {
    body.design_template_id = validTemplateId;
  } else if (designType === 'custom' && validDesignFileId) {
    body.design_file_id = validDesignFileId;
  }
  
  const { status, data } = await apiPost('/cart', body, { Authorization: `Bearer ${token}` });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (status === 201 && data.data) {
    cartItemId = data.data.id;
    console.log(`✅ Tambah item berhasil (item ID: ${cartItemId})`);
  } else {
    console.log('❌ Tambah item gagal');
  }
}

async function testCartUpdate() {
  if (!cartItemId) {
    console.log('\n⚠️  Lewati Update Cart - tidak ada item ID');
    return;
  }
  console.log('\n🔧 PUT /api/cart/{id} - Update jumlah item');
  const { status, data } = await apiPut(`/cart/${cartItemId}`, { quantity: 5 }, { Authorization: `Bearer ${token}` });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (status === 200 && data.data && data.data.quantity === 5) {
    console.log('✅ Update jumlah berhasil');
  } else {
    console.log('❌ Update jumlah gagal');
  }
}

async function testCartDestroy() {
  if (!cartItemId) {
    console.log('\n⚠️  Lewati Hapus Cart - tidak ada item ID');
    return;
  }
  console.log('\n🔧 DELETE /api/cart/{id} - Hapus item keranjang');
  const { status, data } = await apiDelete(`/cart/${cartItemId}`, { Authorization: `Bearer ${token}` });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (status === 200) {
    console.log('✅ Hapus item berhasil');
    cartItemId = null;
  } else {
    console.log('❌ Hapus item gagal');
  }
}

async function testCartClear() {
  console.log('\n🔧 DELETE /api/cart - Kosongkan keranjang');
  const { status, data } = await apiDelete('/cart', { Authorization: `Bearer ${token}` });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (status === 200) {
    console.log('✅ Kosongkan keranjang berhasil');
  } else {
    console.log('❌ Kosongkan keranjang gagal');
  }
}

// ─── Checkout Tests ───

async function testShippingCost() {
  console.log('\n🔧 POST /api/checkout/shipping-cost - Hitung ongkos kirim');
  const { status, data } = await apiPost('/checkout/shipping-cost', {
    origin_city: 'Bandung',
    origin_postal_code: '40135',
    destination_city: 'Jakarta',
    destination_postal_code: '10110',
    weight_gram: 500,
    courier: 'jne',
    service: 'REG',
  }, { Authorization: `Bearer ${token}` });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (status === 200 && data.data && data.data.estimated_cost) {
    console.log(`✅ Ongkos kirim berhasil: Rp${data.data.estimated_cost}, ${data.data.estimated_days} hari`);
  } else {
    console.log('❌ Hitung ongkos kirim gagal');
  }
}

async function testCheckoutStore() {
  console.log('\n🔧 POST /api/checkout - Buat pesanan');
  
  // Tambah item ke cart terlebih dahulu jika belum ada
  if (!cartItemId && validVariantId) {
    const body = {
      variant_id: validVariantId,
      design_type: designType,
      quantity: 1,
    };
    if (designType === 'template' && validTemplateId) {
      body.design_template_id = validTemplateId;
    } else if (designType === 'custom' && validDesignFileId) {
      body.design_file_id = validDesignFileId;
    }
    const { status: sAdd } = await apiPost('/cart', body, { Authorization: `Bearer ${token}` });
    if (sAdd === 201) {
      console.log('   Item ditambahkan ke cart untuk checkout');
    } else {
      console.log('   ⚠️  Gagal menambahkan item ke cart, checkout mungkin gagal');
    }
  }
  
  const { status, data } = await apiPost('/checkout', {
    recipient_name: 'Pembeli Test',
    recipient_phone: '081234567890',
    shipping_address: 'Jl. Contoh No. 123',
    city: 'Jakarta',
    province: 'DKI Jakarta',
    postal_code: '10110',
    courier: 'jne',
    service: 'REG',
    note: 'Tolong dikemas rapi.',
    payment_method: 'qris',
  }, { Authorization: `Bearer ${token}` });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (status === 201 && data.data && data.data.order_id) {
    orderId = data.data.order_id;
    console.log(`✅ Pesanan berhasil dibuat (Order ID: ${orderId}, Number: ${data.data.order_number})`);
    if (data.data.payment && data.data.payment.snap_token) {
      console.log(`   Snap Token: ${data.data.payment.snap_token}`);
    }
  } else {
    console.log('❌ Buat pesanan gagal');
  }
}

async function testCheckoutIndex() {
  console.log('\n🔧 GET /api/checkout - Daftar pesanan');
  const { status, data } = await apiGet('/checkout', { Authorization: `Bearer ${token}` });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (status === 200) {
    console.log('✅ Daftar pesanan berhasil');
  } else {
    console.log('❌ Daftar pesanan gagal');
  }
}

async function testCheckoutShow() {
  if (!orderId) {
    console.log('\n⚠️  Lewati Detail Order - tidak ada order ID');
    return;
  }
  console.log('\n🔧 GET /api/checkout/{id} - Detail pesanan');
  const { status, data } = await apiGet(`/checkout/${orderId}`, { Authorization: `Bearer ${token}` });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (status === 200 && data.data && data.data.id === orderId) {
    console.log('✅ Detail pesanan berhasil');
  } else {
    console.log('❌ Detail pesanan gagal');
  }
}

async function testCheckoutAddNote() {
  if (!orderId) {
    console.log('\n⚠️  Lewati Catatan Order - tidak ada order ID');
    return;
  }
  console.log('\n🔧 POST /api/checkout/{id}/note - Tambah catatan');
  const { status, data } = await apiPost(`/checkout/${orderId}/note`, {
    note: 'Mohon dikirim segera.',
  }, { Authorization: `Bearer ${token}` });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (status === 200 && data.data && data.data.note === 'Mohon dikirim segera.') {
    console.log('✅ Catatan berhasil ditambahkan');
  } else {
    console.log('❌ Catatan gagal ditambahkan');
  }
}

async function testCheckoutPayment() {
  if (!orderId) {
    console.log('\n⚠️  Lewati Detail Pembayaran - tidak ada order ID');
    return;
  }
  console.log('\n🔧 GET /api/checkout/{id}/payment - Detail pembayaran');
  const { status, data } = await apiGet(`/checkout/${orderId}/payment`, { Authorization: `Bearer ${token}` });
  console.log(`Status: ${status}`);
  console.log('Response:', JSON.stringify(data, null, 2));
  if (status === 200 && data.data) {
    console.log('✅ Detail pembayaran berhasil');
  } else {
    console.log('❌ Detail pembayaran gagal');
  }
}

// ─── Main ───

async function main() {
  console.log('🚀 Masga Printing Store API Tests (Node.js)\n');
  console.log(`Pastikan Laravel server berjalan di ${BASE_URL}\n`);
  console.log('----------------------------------------');

  // Ambil data katalog terlebih dahulu (perlu token untuk upload file desain)
  // Kita register dulu untuk dapat token
  const reg = await testRegister();
  if (!reg) {
    console.log('\n❌ Tidak bisa lanjut tanpa register');
    return;
  }
  await testLogin(reg.email);

  // Sekarang baru ambil data katalog (perlu token untuk upload design file)
  await fetchCatalogData();

  // Cart
  await testCartIndex();
  await testCartStore();
  await testCartUpdate();
  await testCartDestroy();
  await testCartClear();

  // Checkout
  await testShippingCost();
  await testCheckoutStore();
  await testCheckoutIndex();
  await testCheckoutShow();
  await testCheckoutAddNote();
  await testCheckoutPayment();

  console.log('\n----------------------------------------');
  console.log('🏁 Semua uji coba selesai');
}

main();
