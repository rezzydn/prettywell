export type Locale = "id" | "en";

type DictShape = {
  nav: Record<string, string>;
  home: {
    eyebrow: string;
    title: readonly string[];
    subtitle: string;
    ctaShop: string;
    ctaConsult: string;
    reviews: (count: string) => string;
    finder: {
      eyebrow: string;
      title: string;
      subtitle: string;
      matches: (n: number) => string;
      seeAll: (concern: string) => string;
      empty: string;
    };
    range: {
      eyebrow: string;
      title: string;
      subtitle: string;
      keyIngredients: string;
      why: string;
      details: string;
      seeAll: string;
    };
    bundle: {
      eyebrow: string;
      title: string;
      subtitle: string;
      upTo: (pct: number) => string;
      save: string;
      normally: string;
      add: string;
      cta: string;
    };
    assurance: { title: string; items: { title: string; body: string }[] };
    marketplaces: { eyebrow: string; title: string };
    newsletter: { eyebrow: string; title: string; subtitle: string; placeholder: string; cta: string };
  };
  product: {
    addToCart: string;
    buyNow: string;
    stock: string;
    review: string;
    ingredients: string;
    howto: string;
    related: string;
    filters: string;
    clear: string;
    sort: string;
    sortOptions: { newest: string; priceAsc: string; priceDesc: string; popular: string };
    empty: string;
    results: (n: number) => string;
  };
  cart: Record<string, string>;
  checkout: Record<string, string>;
  account: Record<string, string>;
  footer: Record<string, string>;
  common: Record<string, string>;
};

export const dict: Record<Locale, DictShape> = {
  id: {
    nav: {
      home: "Beranda",
      products: "Produk",
      concerns: "Concern Kulit",
      about: "Tentang",
      stories: "Cerita Kami",
      mission: "Visi & Misi",
      careers: "Karier",
      contact: "Kontak",
      stores: "Temukan Kami",
      membership: "Membership",
      distributor: "Mitra Seller",
      account: "Akun",
      login: "Masuk",
      register: "Daftar",
      logout: "Keluar",
      cart: "Keranjang",
      orders: "Pesanan Saya",
      tracking: "Lacak Paket",
      search: "Cari produk, concern, ritual...",
    },
    home: {
      eyebrow: "Skincare lokal, harga masuk akal",
      title: ["Formula jujur,", "hasil yang berani."],
      subtitle:
        "Rangkaian kecil yang fokus merawat skin barrier dan memudarkan bekas jerawat. Diracik di Indonesia, harganya tetap bersahabat.",
      ctaShop: "Belanja Katalog",
      ctaConsult: "Konsultasi Kulit",
      reviews: (count) => `dari ${count} ulasan`,
      finder: {
        eyebrow: "Mulai dari kulitmu",
        title: "Kulit kamu lagi kenapa?",
        subtitle:
          "Pilih satu concern. Kami tunjukkan produk yang paling masuk akal, bukan yang paling mahal.",
        matches: (n) => `${n} produk cocok`,
        seeAll: (concern) => `Lihat semua untuk ${concern}`,
        empty: "Belum ada produk untuk concern ini.",
      },
      range: {
        eyebrow: "Rangkaian lengkap",
        title: "Sedikit produk, masing-masing ada alasannya.",
        subtitle: "Kandungan kuncinya kami tulis di depan, bukan di balik kemasan.",
        keyIngredients: "Kandungan kunci",
        why: "Kenapa ini bekerja",
        details: "Lihat detail produk",
        seeAll: "Lihat katalog",
      },
      bundle: {
        eyebrow: "Paket bundle",
        title: "Rutinitas lengkap, harga lebih ringan.",
        subtitle: "Harga bundle selalu di bawah total harga satuannya. Selisihnya kami tulis apa adanya.",
        upTo: (pct) => `Hemat sampai ${pct}%`,
        save: "Hemat",
        normally: "Normalnya",
        add: "Tambah",
        cta: "Lihat semua bundle",
      },
      assurance: {
        title: "Belanja tenang.",
        items: [
          { title: "Potongan Rp15.000", body: "Pakai kode ONGR01 di keranjang atau checkout, langsung terpotong dari totalmu." },
          { title: "Harga official", body: "100% asli, langsung dari brand tanpa markup reseller." },
          { title: "Konsultasi gratis", body: "Tanya beauty advisor kami, Senin sampai Sabtu, 09.00 sampai 16.00 WIB." },
          { title: "Pembayaran aman", body: "Diproses Xendit: VA, e-wallet, QRIS, kartu, atau COD." },
          { title: "Retur 7 hari", body: "Produk tidak sesuai pesanan? Ongkir kirim balik kami tanggung." },
        ],
      },
      marketplaces: {
        eyebrow: "Tersedia juga di",
        title: "Lebih nyaman belanja di marketplace?",
      },
      newsletter: {
        eyebrow: "Surat dari Prettywell",
        title: "Tips skincare jujur, sebulan sekali.",
        subtitle:
          "Tanpa spam, tanpa hard-selling. Hanya rutinitas, behind-the-scene formulasi, dan promo khusus pelanggan.",
        placeholder: "kamu@email.com",
        cta: "Berlangganan",
      },
    },
    product: {
      addToCart: "Masukkan keranjang",
      buyNow: "Beli sekarang",
      stock: "Stok",
      review: "Ulasan",
      ingredients: "Komposisi",
      howto: "Cara pakai",
      related: "Mungkin kamu suka",
      filters: "Filter",
      clear: "Reset",
      sort: "Urutkan",
      sortOptions: {
        newest: "Terbaru",
        priceAsc: "Harga: termurah",
        priceDesc: "Harga: termahal",
        popular: "Paling populer",
      },
      empty: "Belum ada produk yang cocok dengan filter ini.",
      results: (n: number) => `${n} produk`,
    },
    cart: {
      title: "Keranjang kamu",
      empty: "Keranjang kosong. Yuk pilih ritual pertamamu.",
      browse: "Lihat produk",
      product: "Produk",
      qty: "Qty",
      price: "Harga",
      subtotal: "Subtotal",
      shipping: "Ongkir",
      shippingNote: "Dihitung di langkah berikutnya",
      discount: "Diskon",
      total: "Total",
      voucher: "Punya kode promo?",
      apply: "Terapkan",
      checkout: "Lanjut ke pembayaran",
      remove: "Hapus",
    },
    checkout: {
      title: "Pembayaran",
      contact: "Kontak",
      shipping: "Alamat pengiriman",
      method: "Metode pengiriman",
      payment: "Pembayaran",
      placeOrder: "Buat pesanan",
      summary: "Ringkasan pesanan",
    },
    account: {
      welcome: "Halo lagi.",
      loginTitle: "Masuk ke akunmu",
      loginSubtitle: "Lanjutkan ritualmu, simpan alamat, dan track paket.",
      registerTitle: "Buat akun Prettywell",
      registerSubtitle: "Daftar gratis. Dapat promo member dan poin di setiap pembelian.",
      email: "Email",
      password: "Password",
      name: "Nama lengkap",
      phone: "Nomor HP",
      submit: "Lanjutkan",
      noAccount: "Belum punya akun?",
      haveAccount: "Sudah punya akun?",
      forgot: "Lupa password?",
    },
    footer: {
      tagline: "Formula jujur, harga masuk akal. Diracik di Kediri, Jawa Timur.",
      explore: "Jelajahi",
      help: "Bantuan",
      brand: "Brand",
      legal: "Legal",
      contact: "Halo, sapa kami",
      copy: "© Official Prettywell. All Rights Reserved.",
    },
    common: {
      seeAll: "Lihat semua",
      readMore: "Selengkapnya",
      learnMore: "Pelajari",
      back: "Kembali",
      idLang: "Bahasa Indonesia",
      enLang: "English",
    },
  },
  en: {
    nav: {
      home: "Home",
      products: "Products",
      concerns: "By Concern",
      about: "About",
      stories: "Our Story",
      mission: "Vision & Mission",
      careers: "Careers",
      contact: "Contact",
      stores: "Find Us",
      membership: "Membership",
      distributor: "Become a Seller",
      account: "Account",
      login: "Sign in",
      register: "Sign up",
      logout: "Sign out",
      cart: "Cart",
      orders: "Orders",
      tracking: "Track package",
      search: "Search products, concerns, rituals...",
    },
    home: {
      eyebrow: "Local skincare, sensible prices",
      title: ["Honest formulas,", "louder results."],
      subtitle:
        "A small range focused on caring for your skin barrier and fading acne marks. Formulated in Indonesia, priced like a friend would.",
      ctaShop: "Shop the catalog",
      ctaConsult: "Skin consultation",
      reviews: (count) => `from ${count} reviews`,
      finder: {
        eyebrow: "Start with your skin",
        title: "What is your skin up to?",
        subtitle:
          "Pick one concern. We will show you the most sensible products, not the most expensive ones.",
        matches: (n) => `${n} ${n === 1 ? "match" : "matches"}`,
        seeAll: (concern) => `See everything for ${concern}`,
        empty: "No products for this concern yet.",
      },
      range: {
        eyebrow: "The full range",
        title: "Few products, each with a reason.",
        subtitle: "Key ingredients up front, not hidden on the back of the box.",
        keyIngredients: "Key ingredients",
        why: "Why it works",
        details: "View product details",
        seeAll: "Browse the catalog",
      },
      bundle: {
        eyebrow: "Bundles",
        title: "A full routine, a lighter price.",
        subtitle: "A bundle always costs less than its parts. We show the exact difference.",
        upTo: (pct) => `Save up to ${pct}%`,
        save: "Save",
        normally: "Normally",
        add: "Add",
        cta: "See all bundles",
      },
      assurance: {
        title: "Shop with peace of mind.",
        items: [
          { title: "Rp15,000 off", body: "Use code ONGR01 in your cart or at checkout and it comes straight off your total." },
          { title: "Official price", body: "100% authentic, straight from the brand, no reseller markup." },
          { title: "Free consultation", body: "Ask our beauty advisor, Monday to Saturday, 9am to 4pm Jakarta time." },
          { title: "Secure payment", body: "Processed by Xendit: VA, e-wallets, QRIS, cards, or COD." },
          { title: "7-day returns", body: "Not what you ordered? We cover the return shipping." },
        ],
      },
      marketplaces: {
        eyebrow: "Also available on",
        title: "Prefer shopping on a marketplace?",
      },
      newsletter: {
        eyebrow: "A letter from Prettywell",
        title: "Honest skincare tips, once a month.",
        subtitle:
          "No spam, no hard sell. Just routines, formulation behind-the-scenes, and subscriber-only promos.",
        placeholder: "you@email.com",
        cta: "Subscribe",
      },
    },
    product: {
      addToCart: "Add to cart",
      buyNow: "Buy now",
      stock: "Stock",
      review: "Reviews",
      ingredients: "Ingredients",
      howto: "How to use",
      related: "You might also like",
      filters: "Filters",
      clear: "Reset",
      sort: "Sort",
      sortOptions: {
        newest: "Newest",
        priceAsc: "Price: low to high",
        priceDesc: "Price: high to low",
        popular: "Most popular",
      },
      empty: "No products match these filters.",
      results: (n: number) => `${n} products`,
    },
    cart: {
      title: "Your cart",
      empty: "Your cart is empty. Pick your first ritual.",
      browse: "Browse products",
      product: "Product",
      qty: "Qty",
      price: "Price",
      subtotal: "Subtotal",
      shipping: "Shipping",
      shippingNote: "Calculated next",
      discount: "Discount",
      total: "Total",
      voucher: "Have a promo code?",
      apply: "Apply",
      checkout: "Continue to payment",
      remove: "Remove",
    },
    checkout: {
      title: "Checkout",
      contact: "Contact",
      shipping: "Shipping address",
      method: "Shipping method",
      payment: "Payment",
      placeOrder: "Place order",
      summary: "Order summary",
    },
    account: {
      welcome: "Welcome back.",
      loginTitle: "Sign in to your account",
      loginSubtitle: "Continue your ritual, save addresses, and track packages.",
      registerTitle: "Create your Prettywell account",
      registerSubtitle: "Free. Get member promos and points on every purchase.",
      email: "Email",
      password: "Password",
      name: "Full name",
      phone: "Phone number",
      submit: "Continue",
      noAccount: "Don't have an account?",
      haveAccount: "Already have an account?",
      forgot: "Forgot password?",
    },
    footer: {
      tagline: "Honest formulas, sensible prices. Made in Kediri, East Java.",
      explore: "Explore",
      help: "Help",
      brand: "Brand",
      legal: "Legal",
      contact: "Say hello",
      copy: "© Official Prettywell. All Rights Reserved.",
    },
    common: {
      seeAll: "See all",
      readMore: "Read more",
      learnMore: "Learn more",
      back: "Back",
      idLang: "Bahasa Indonesia",
      enLang: "English",
    },
  },
};

export type Dict = DictShape;
