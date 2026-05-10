export type Locale = "id" | "en";

type DictShape = {
  nav: Record<string, string>;
  home: {
    eyebrow: string;
    title: readonly string[];
    subtitle: string;
    ctaShop: string;
    ctaConsult: string;
    benefits: { title: string; items: { kicker: string; label: string; body: string }[] };
    categories: { eyebrow: string; title: string; seeAll: string };
    concerns: { eyebrow: string; title: string; subtitle: string };
    bundle: { eyebrow: string; title: string; cta: string };
    services: { title: string; items: { title: string; sub: string; body: string }[] };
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
      eyebrow: "Skincare anak muda Indonesia",
      title: ["Formula jujur,", "hasil yang berani."],
      subtitle:
        "Lima produk pilihan yang merawat skin barrier dan memudarkan bekas jerawat. Diracik di Indonesia, harga ramah pelajar.",
      ctaShop: "Belanja Katalog",
      ctaConsult: "Konsultasi Kulit",
      benefits: {
        title: "Tenang, kami pikirin yang penting.",
        items: [
          {
            kicker: "Subsidi ongkir",
            label: "ONGR01",
            body: "Pakai kode di checkout, ongkir kami yang tanggung sebagian.",
          },
          {
            kicker: "Harga official",
            label: "100% asli",
            body: "Tidak ada markup reseller, langsung dari brand.",
          },
          {
            kicker: "Konsultasi gratis",
            label: "Sen-Sab, 09–16 WIB",
            body: "Tanya beauty advisor kami sebelum kamu beli.",
          },
        ],
      },
      categories: {
        eyebrow: "Pilih sesuai ritualmu",
        title: "Tiga rak pendek, semua yang kamu butuhkan.",
        seeAll: "Lihat semua",
      },
      concerns: {
        eyebrow: "Solusi masalah kulit",
        title: "Kulit kamu sedang cerita apa?",
        subtitle:
          "Pilih concern di bawah. Kami tunjukkan ritual paling masuk akal, bukan yang termahal.",
      },
      bundle: {
        eyebrow: "Paket bundle",
        title: "Tiga langkah. Satu kotak. Hemat sampai 25%.",
        cta: "Lihat semua bundle",
      },
      services: {
        title: "Belanja tenang.",
        items: [
          {
            title: "Customer Care",
            sub: "Butuh bantuan?",
            body: "Tim kami menjawab DM dalam 1 jam pada jam kerja, lewat WhatsApp atau Instagram.",
          },
          {
            title: "Pembayaran aman",
            sub: "Cepat & terpercaya",
            body: "Diproses lewat Midtrans. Mendukung VA, e-wallet, kartu, dan QRIS.",
          },
          {
            title: "Pengembalian mudah",
            sub: "Gratis 7 hari",
            body: "Jika produkmu tidak sesuai pesanan, kami tanggung biaya kirim balik.",
          },
        ],
      },
      marketplaces: {
        eyebrow: "Tersedia juga di",
        title: "Beli di marketplace favoritmu.",
      },
      newsletter: {
        eyebrow: "Surat dari Prettywell",
        title: "Tips skincare jujur, sebulan sekali.",
        subtitle:
          "Tanpa spam, tanpa hard-selling. Hanya rutinitas, behind-the-scene formulasi, dan promo pelajar.",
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
      registerSubtitle: "Daftar gratis. Dapatkan promo pelajar dan poin di setiap pembelian.",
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
      tagline: "#SkincareUntukPelajar. Diracik di Indonesia, untuk kulit muda.",
      explore: "Jelajahi",
      help: "Bantuan",
      brand: "Brand",
      legal: "Legal",
      contact: "Halo, sapa kami",
      copy: "© Prettywell, sejak 2020. Diracik dengan sayang di Kediri, Jawa Timur.",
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
      products: "Shop",
      concerns: "By Concern",
      about: "About",
      stories: "Our Story",
      mission: "Vision & Mission",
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
      eyebrow: "Skincare young Indonesia trusts",
      title: ["Honest formulas,", "louder results."],
      subtitle:
        "Five hero products that care for your skin barrier and fade acne marks. Formulated in Indonesia, priced for students.",
      ctaShop: "Shop the catalog",
      ctaConsult: "Skin consultation",
      benefits: {
        title: "We sweat the small stuff.",
        items: [
          {
            kicker: "Shipping subsidy",
            label: "ONGR01",
            body: "Use the code at checkout, we cover part of the shipping.",
          },
          {
            kicker: "Official price",
            label: "100% authentic",
            body: "No reseller markup, straight from the brand.",
          },
          {
            kicker: "Free consultation",
            label: "Mon–Sat, 9am–4pm",
            body: "Talk to our beauty advisor before you spend a rupiah.",
          },
        ],
      },
      categories: {
        eyebrow: "Pick your ritual",
        title: "Three short shelves, everything you need.",
        seeAll: "See all",
      },
      concerns: {
        eyebrow: "Skin concerns",
        title: "What is your skin telling you?",
        subtitle:
          "Pick a concern below, we will show you the most reasonable ritual, not the most expensive one.",
      },
      bundle: {
        eyebrow: "Bundles",
        title: "Three steps. One box. Save up to 25%.",
        cta: "See all bundles",
      },
      services: {
        title: "Shop with peace of mind.",
        items: [
          {
            title: "Customer care",
            sub: "Need help?",
            body: "Our team replies within one hour during business hours, on WhatsApp or Instagram.",
          },
          {
            title: "Secure payment",
            sub: "Fast & trusted",
            body: "Processed by Midtrans. Supports VA, e-wallet, card, and QRIS.",
          },
          {
            title: "Easy returns",
            sub: "Free, within 7 days",
            body: "If your product is not as ordered, we cover the return shipping.",
          },
        ],
      },
      marketplaces: {
        eyebrow: "Also available on",
        title: "Buy from your favorite marketplace.",
      },
      newsletter: {
        eyebrow: "A letter from Prettywell",
        title: "Honest skincare tips, once a month.",
        subtitle:
          "No spam, no hard sell. Just routines, formulation behind-the-scenes, and student promos.",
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
      registerSubtitle: "Free. Get student promos and points on every purchase.",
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
      tagline: "#SkincareForStudents. Formulated in Indonesia, for young skin.",
      explore: "Explore",
      help: "Help",
      brand: "Brand",
      legal: "Legal",
      contact: "Say hello",
      copy: "© Prettywell, since 2020. Crafted with care in Kediri, East Java.",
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
