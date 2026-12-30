
import React, { useEffect, useMemo, useState } from 'react';
import {
  Search, ShoppingBag, Menu, X, Plus, Minus, Trash2,
  ShieldCheck, Package, LayoutDashboard, LogOut, Pencil,
  ImagePlus, CheckCircle2, AlertCircle, ArrowRight,
  MessageCircle, SlidersHorizontal, MapPin, Phone
} from 'lucide-react';

import {
  isSupabaseConfigured,
  supabase,
  whatsappNumber
} from './supabase';

// ===============================
// WEBSITE INFORMATION
// ===============================

const money = n =>
  `৳${Number(n || 0).toLocaleString('en-BD')}`;

const CONTACT_NUMBERS = [
  '01819-688598',
  '01748-958549'
];

const CONTACT_ADDRESS =
  'Main Road, Uttar Bazar, Basurhat, Companiganj, Noakhali, Bangladesh';

const PROPRIETOR =
  'Hafez Mohamed Sha Alam';

// ===============================
// DEMO PRODUCTS
// ===============================

const demoProducts = [
  {
    id: 'sample-1',
    name: 'Premium Everyday Collection',
    category: 'Fashion',
    price: 1250,
    description: 'A refined everyday essential with a clean, premium finish.',
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85',
    featured: true
  },
  {
    id: 'sample-2',
    name: 'Modern Lifestyle Accessory',
    category: 'Accessories',
    price: 890,
    description: 'Thoughtful details, practical design and lasting style.',
    image_url: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=900&q=85',
    featured: false
  },
  {
    id: 'sample-3',
    name: 'Signature Home Essential',
    category: 'Home',
    price: 1650,
    description: 'Bring a little more character to your everyday space.',
    image_url: 'https://images.unsplash.com/photo-1490312278390-ab64016e0aa9?auto=format&fit=crop&w=900&q=85',
    featured: false
  },
  {
    id: 'sample-4',
    name: 'Classic Select Series',
    category: 'Fashion',
    price: 1450,
    description: 'A versatile pick selected for quality and comfort.',
    image_url: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85',
    featured: true
  }
];

// ===============================
// MAIN APP
// ===============================

function App() {

  const [products, setProducts] = useState(demoProducts);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  const [session, setSession] = useState(null);
  const [adminTab, setAdminTab] = useState('products');

  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const [orderForm, setOrderForm] = useState({
    name: '',
    phone: '',
    address: ''
  });

  const [editing, setEditing] = useState(null);

  const [productForm, setProductForm] = useState({
    name: '',
    category: 'General',
    price: '',
    description: '',
    image_url: '',
    featured: false
  });

  const [imageFile, setImageFile] = useState(null);

  const [login, setLogin] = useState({
    email: '',
    password: ''
  });

  const [zoomImage, setZoomImage] = useState(null);

  // ===============================
  // SUPABASE AUTHENTICATION
  // ===============================

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
    });

    return () => subscription.unsubscribe();
  }, []);

  // ===============================
  // LOAD DATABASE DATA
  // ===============================

  useEffect(() => {
    if (!supabase) return;

    loadProducts();

    if (session) {
      loadOrders();
    }
  }, [session]);

  async function loadProducts() {
    if (!supabase) return;

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error) {
      setNotice(error.message);
      return;
    }

    setProducts(data || []);
  }

  async function loadOrders() {
    if (!supabase) return;

    const {
      data: userData,
      error: userError
    } = await supabase.auth.getUser();

    if (userError || !userData.user) {
      setNotice('Admin login session not found. Please login again.');
      return;
    }

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setNotice(error.message);
      return;
    }

    setOrders(data || []);
    setNotice(`Orders loaded: ${(data || []).length}`);
  }

  // ===============================
  // PRODUCT FILTER
  // ===============================

  const categories = [
    'All',
    ...new Set(
      products.map(p => p.category).filter(Boolean)
    )
  ];

  const shown = useMemo(() => {
    return products.filter(p =>
      (category === 'All' || p.category === category) &&
      `${p.name} ${p.category} ${p.description || ''}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [products, category, search]);

  // ===============================
  // CART
  // ===============================

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const count = cart.reduce(
    (sum, item) => sum + item.qty,
    0
  );

  const add = product => {
    setCart(old => {
      const found = old.find(x => x.id === product.id);

      return found
        ? old.map(x =>
            x.id === product.id
              ? { ...x, qty: x.qty + 1 }
              : x
          )
        : [...old, { ...product, qty: 1 }];
    });

    setNotice('Added to your bag');

    setTimeout(() => setNotice(''), 2200);
  };

  const changeQty = (id, delta) => {
    setCart(old =>
      old
        .map(x =>
          x.id === id
            ? { ...x, qty: x.qty + delta }
            : x
        )
        .filter(x => x.qty > 0)
    );
  };

  const field = (key, value) => {
    setProductForm(old => ({
      ...old,
      [key]: value
    }));
  };

  // ===============================
  // CUSTOMER ORDER
  // ===============================

  async function submitOrder(e) {
    e.preventDefault();

    if (!cart.length) return;

    if (
      !orderForm.name.trim() ||
      !orderForm.phone.trim() ||
      !orderForm.address.trim()
    ) {
      return setNotice('Please complete all customer details.');
    }

    setBusy(true);

    const payload = {
      customer_name: orderForm.name,
      phone: orderForm.phone,
      address: orderForm.address,

      items: cart.map(p => ({
        product_id: p.id,
        product_name: p.name,
        unit_price: p.price,
        quantity: p.qty
      })),

      total,
      status: 'pending'
    };

    if (supabase) {
      const { error } = await supabase
        .from('orders')
        .insert(payload);

      if (error) {
        setBusy(false);
        setNotice(error.message);
        return;
      }
    }

    const lines = cart
      .map(p =>
        `• ${p.name} × ${p.qty} — ${money(p.price * p.qty)}`
      )
      .join('\n');

    const message = `RAHAT TRADER'S order
Name: ${orderForm.name}
Phone: ${orderForm.phone}
Address: ${orderForm.address}

${lines}

Total: ${money(total)}`;

    if (whatsappNumber) {
      window.open(
        `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
        '_blank',
        'noopener,noreferrer'
      );
    }

    setCart([]);
    setOrderForm({
      name: '',
      phone: '',
      address: ''
    });

    setBusy(false);
    setCartOpen(false);
    setNotice('Order submitted. Thank you!');
  }

  // ===============================
  // ADMIN LOGIN
  // ===============================

  async function signIn(e) {
    e.preventDefault();

    if (!supabase) {
      return setNotice('Connect Supabase first using the setup guide.');
    }

    setBusy(true);

    const { error } = await supabase.auth.signInWithPassword(login);

    setBusy(false);

    if (error) {
      setNotice(error.message);
    } else {
      setNotice('Admin signed in.');
    }
  }

  async function signOut() {
    if (supabase) {
      await supabase.auth.signOut();
    }

    setSession(null);
    setAdminOpen(false);
  }

  // ===============================
  // SAVE PRODUCT
  // ===============================

  async function saveProduct(e) {
    e.preventDefault();

    if (!supabase) {
      return setNotice('Supabase is not configured.');
    }

    if (
      !productForm.name.trim() ||
      !productForm.category.trim() ||
      !productForm.price ||
      Number(productForm.price) < 0
    ) {
      return setNotice('Please enter valid product details.');
    }

    setBusy(true);

    let image_url = productForm.image_url;

    if (imageFile) {
      const ext = imageFile.name.split('.').pop();
      const path = `${crypto.randomUUID()}.${ext}`;

      const {
        error: uploadError
      } = await supabase.storage
        .from('product-images')
        .upload(path, imageFile, {
          upsert: false
        });

      if (uploadError) {
        setBusy(false);
        return setNotice(uploadError.message);
      }

      const { data } = supabase.storage
        .from('product-images')
        .getPublicUrl(path);

      image_url = data.publicUrl;
    }

    const record = {
      name: productForm.name,
      category: productForm.category,
      price: Number(productForm.price),
      description: productForm.description,
      image_url,
      featured: productForm.featured,
      is_active: true
    };

    const query = editing
      ? supabase
          .from('products')
          .update(record)
          .eq('id', editing)
      : supabase
          .from('products')
          .insert(record);

    const { error } = await query;

    setBusy(false);

    if (error) {
      return setNotice(error.message);
    }

    setEditing(null);
    setImageFile(null);

    setProductForm({
      name: '',
      category: 'General',
      price: '',
      description: '',
      image_url: '',
      featured: false
    });

    await loadProducts();

    setNotice('Product saved.');
  }

  // ===============================
  // EDIT PRODUCT
  // ===============================

  function editProduct(p) {
    setEditing(p.id);

    setProductForm({
      name: p.name,
      category: p.category || 'General',
      price: String(p.price),
      description: p.description || '',
      image_url: p.image_url || '',
      featured: !!p.featured
    });

    setImageFile(null);
    setAdminTab('products');
  }

  // ===============================
  // DELETE PRODUCT
  // ===============================

  async function deleteProduct(id) {
    if (!confirm('Delete this product?')) return;

    if (!supabase) return;

    const { error } = await supabase
      .from('products')
      .update({ is_active: false })
      .eq('id', id);

    if (error) {
      setNotice(error.message);
    } else {
      await loadProducts();
      setNotice('Product removed.');
    }
  }

  // ===============================
  // UPDATE ORDER STATUS
  // ===============================

  async function updateOrder(id, status) {
    if (!supabase) return;

    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id);

    if (error) {
      setNotice(error.message);
    } else {
      await loadOrders();
    }
  }

  // ===============================
  // WEBSITE DISPLAY
  // ===============================

  return (
    <div className="app-shell">

      <div className="topline">
        WELCOME TO RAHAT TRADER'S
        <span>✦</span>
        QUALITY • TRUST • VALUE
      </div>

      <header className="header">

        <button
          className="icon-btn mobile-menu"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menu"
        >
          {mobileOpen ? <X /> : <Menu />}
        </button>

        <a className="brand" href="#home">
          <span className="brand-mark">RT</span>

          <span>
            <b>RAHAT TRADER'S</b>
            <small>YOUR TRUSTED SHOPPING DESTINATION</small>
          </span>
        </a>

        <nav className={mobileOpen ? 'nav nav-open' : 'nav'}>
          <a href="#home" onClick={() => setMobileOpen(false)}>Home</a>
          <a href="#shop" onClick={() => setMobileOpen(false)}>Shop</a>
          <a href="#about" onClick={() => setMobileOpen(false)}>About</a>
          <a href="#contact" onClick={() => setMobileOpen(false)}>Contact</a>
        </nav>

        <div className="header-actions">

          <button
            className="admin-link"
            onClick={() => setAdminOpen(true)}
          >
            <ShieldCheck size={17} />
            Admin
          </button>

          <button
            className="bag-btn"
            onClick={() => setCartOpen(true)}
            aria-label="Shopping bag"
          >
            <ShoppingBag size={20} />
            <span>Bag</span>
            <i>{count}</i>
          </button>

        </div>
      </header>

      <main id="home">

        {/* HERO SECTION */}

        <section className="hero">

          <div className="hero-copy">

            <div className="eyebrow">
              <span />
              THE RAHAT EDITION
            </div>

            <h1>
              Shop with
              <br />
              <em>confidence.</em>
            </h1>

            <p>
              Discover thoughtfully selected products, great value
              and a shopping experience built around you.
            </p>

            <a className="gold-btn" href="#shop">
              EXPLORE COLLECTION
              <ArrowRight size={16} />
            </a>

            <div className="hero-proof">
              <span>✦</span>
              A better way to shop, every day.
            </div>

          </div>

          <div className="hero-art">
            <div className="hero-image" />

            <div className="hero-stamp">
              QUALITY
              <br />
              <b>FIRST</b>
              <span>✦</span>
            </div>

            <div className="hero-caption">
              CURATED FOR EVERYDAY LIVING
              <span>— 01</span>
            </div>
          </div>

        </section>

        {/* BENEFITS */}

        <section className="benefits">

          <div>
            <ShieldCheck />
            <span>
              <b>Trusted shopping</b>
              <small>Service you can count on</small>
            </span>
          </div>

          <div>
            <Package />
            <span>
              <b>Selected with care</b>
              <small>Quality-first collection</small>
            </span>
          </div>

          <div>
            <MessageCircle />
            <span>
              <b>Personal support</b>
              <small>We're here to help</small>
            </span>
          </div>

        </section>

        {/* SHOP SECTION */}

        <section className="shop-section" id="shop">

          <div className="section-head">

            <div>
              <div className="eyebrow">THE COLLECTION</div>

              <h2>
                Find your <em>favourite.</em>
              </h2>

              <p>
                Explore our latest picks and everyday essentials.
              </p>
            </div>

            <div className="result-count">
              {shown.length} PRODUCTS
            </div>

          </div>

          <div className="shop-tools">

            <div className="search-box">
              <Search size={18} />

              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search products..."
              />
            </div>

            <div className="category-wrap">
              <SlidersHorizontal size={17} />

              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                aria-label="Filter category"
              >
                {categories.map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>

          </div>

          <div className="product-grid">

            {shown.map(p => {

              const productImage =
                p.image_url ||
                'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85';

              return (
                <article className="product-card" key={p.id}>

                  <div className="product-image">

                    <img
                      src={productImage}
                      alt={p.name}
                      onClick={() => setZoomImage(productImage)}
                    />

                    {p.featured && (
                      <span className="product-tag">
                        FEATURED
                      </span>
                    )}

                    <button
                      className="quick-add"
                      onClick={() => add(p)}
                    >
                      <Plus size={17} />
                      ADD TO BAG
                    </button>

                  </div>

                  <div className="product-meta">
                    <span>{p.category || 'COLLECTION'}</span>
                    <strong>{money(p.price)}</strong>
                  </div>

                  <h3>{p.name}</h3>

                  <p>
                    {p.description || 'Selected with care by RAHAT TRADER’S.'}
                  </p>

                </article>
              );
            })}

          </div>

          {!shown.length && (
            <div className="empty-state">
              No products found. Try another search or category.
            </div>
          )}

        </section>

        {/* ABOUT SECTION */}

        <section className="statement" id="about">

          <div className="statement-mark">RT</div>

          <div>

            <div className="eyebrow">ABOUT US</div>

            <h2>
              Good choices.
              <br />
              <em>Honest value.</em>
            </h2>

            <p>
              At RAHAT TRADER'S, our goal is simple:
              provide quality products, honest value and friendly
              customer service. We are here to make your shopping
              experience easy and comfortable.
            </p>

            <div className="about-contact-details">

              <h3>Contact Information</h3>

              <p>
                <strong>Proprietor:</strong>
                {' '}
                {PROPRIETOR}
              </p>

              <p>
                <MapPin size={17} />
                {CONTACT_ADDRESS}
              </p>

              {CONTACT_NUMBERS.map(number => (
                <p key={number}>
                  <Phone size={17} />

                  <a
                    href={`tel:+88${number.replace(/-/g, '').replace(/^0/, '')}`}
                  >
                    {number}
                  </a>
                </p>
              ))}

            </div>

          </div>

        </section>

        {/* CONTACT SECTION */}

        <section className="contact-strip" id="contact">

          <div>

            <div className="eyebrow">NEED A HAND?</div>

            <h2>We're just a message away.</h2>

            <p>
              Call us if you have a question about a product or your order.
            </p>

            <div className="contact-phone-list">

              {CONTACT_NUMBERS.map(number => (
                <a
                  key={number}
                  href={`tel:+88${number.replace(/-/g, '').replace(/^0/, '')}`}
                >
                  <Phone size={16} />
                  {number}
                </a>
              ))}

            </div>

            <p className="contact-address">
              <MapPin size={16} />
              {CONTACT_ADDRESS}
            </p>

          </div>

        </section>

      </main>

      {/* FOOTER */}

      <footer>

        <a className="footer-brand" href="#home">
          RAHAT TRADER'S
          <span>✦</span>
        </a>

        <small>
          © {new Date().getFullYear()} RAHAT TRADER'S.
          ALL RIGHTS RESERVED.
        </small>

        <a href="#home">BACK TO TOP ↑</a>

      </footer>

      {/* NOTIFICATION */}

      {notice && (
        <div className="toast">
          <CheckCircle2 size={17} />
          {notice}
        </div>
      )}

      {/* SHOPPING CART */}

      {cartOpen && (
        <div
          className="overlay"
          onMouseDown={e =>
            e.target === e.currentTarget && setCartOpen(false)
          }
        >

          <aside className="drawer">

            <div className="drawer-head">

              <div>
                <div className="eyebrow">YOUR SELECTION</div>

                <h2>
                  Shopping bag <span>({count})</span>
                </h2>
              </div>

              <button
                className="icon-btn"
                onClick={() => setCartOpen(false)}
              >
                <X />
              </button>

            </div>

            {!cart.length ? (

              <div className="empty-state">
                Your bag is waiting for something special.
              </div>

            ) : (

              <>

                <div className="cart-items">

                  {cart.map(p => (
                    <div className="cart-item" key={p.id}>

                      <img src={p.image_url} alt="" />

                      <div className="cart-item-info">

                        <b>{p.name}</b>

                        <small>{money(p.price)}</small>

                        <div className="qty">

                          <button onClick={() => changeQty(p.id, -1)}>
                            <Minus size={13} />
                          </button>

                          <span>{p.qty}</span>

                          <button onClick={() => changeQty(p.id, 1)}>
                            <Plus size={13} />
                          </button>

                        </div>

                      </div>

                      <button
                        className="remove"
                        onClick={() =>
                          setCart(old => old.filter(x => x.id !== p.id))
                        }
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  ))}

                </div>

                <div className="cart-total">
                  <span>Subtotal</span>
                  <b>{money(total)}</b>
                </div>

                <form className="order-form" onSubmit={submitOrder}>

                  <h3>Delivery details</h3>

                  <label>
                    Full name

                    <input
                      required
                      value={orderForm.name}
                      onChange={e =>
                        setOrderForm({
                          ...orderForm,
                          name: e.target.value
                        })
                      }
                      placeholder="Your name"
                    />
                  </label>

                  <label>
                    Phone number

                    <input
                      required
                      value={orderForm.phone}
                      onChange={e =>
                        setOrderForm({
                          ...orderForm,
                          phone: e.target.value
                        })
                      }
                      placeholder="01XXXXXXXXX"
                      inputMode="tel"
                    />
                  </label>

                  <label>
                    Delivery address

                    <textarea
                      required
                      value={orderForm.address}
                      onChange={e =>
                        setOrderForm({
                          ...orderForm,
                          address: e.target.value
                        })
                      }
                      placeholder="House, road, area, district"
                    />
                  </label>

                  <button className="gold-btn full" disabled={busy}>
                    {busy
                      ? 'SUBMITTING...'
                      : 'PLACE ORDER VIA WHATSAPP'}

                    <ArrowRight size={16} />
                  </button>

                  <small className="form-note">
                    Your order details will be sent to our WhatsApp.
                  </small>

                </form>

              </>

            )}

          </aside>

        </div>
      )}

      {/* ADMIN PANEL */}

      {adminOpen && (
        <div className="overlay admin-overlay">

          <section className="admin-panel">

            <div className="admin-top">

              <a className="brand" href="#home">

                <span className="brand-mark">RT</span>

                <span>
                  <b>RAHAT TRADER'S</b>
                  <small>ADMIN CONSOLE</small>
                </span>

              </a>

              <button
                className="icon-btn"
                onClick={() => setAdminOpen(false)}
              >
                <X />
              </button>

            </div>

            {!session ? (

              <div className="login-wrap">

                <div className="eyebrow">RESTRICTED ACCESS</div>

                <h2>
                  Admin <em>sign in.</em>
                </h2>

                <p>
                  Sign in with the administrator account created
                  in Supabase Authentication.
                </p>

                <form onSubmit={signIn} className="order-form">

                  <label>
                    Email address

                    <input
                      type="email"
                      required
                      value={login.email}
                      onChange={e =>
                        setLogin({
                          ...login,
                          email: e.target.value
                        })
                      }
                    />
                  </label>

                  <label>
                    Password

                    <input
                      type="password"
                      required
                      value={login.password}
                      onChange={e =>
                        setLogin({
                          ...login,
                          password: e.target.value
                        })
                      }
                    />
                  </label>

                  <button className="gold-btn full" disabled={busy}>
                    {busy ? 'PLEASE WAIT...' : 'SIGN IN'}
                    <ArrowRight size={16} />
                  </button>

                </form>

                {!isSupabaseConfigured && (
                  <p className="setup-warning">
                    <AlertCircle size={16} />
                    Supabase is not configured yet.
                    Follow SUPABASE_SETUP.md.
                  </p>
                )}

              </div>

            ) : (

              <>

                <div className="admin-welcome">

                  <div>
                    <div className="eyebrow">CONTROL CENTRE</div>
                    <h2>Dashboard</h2>
                  </div>

                  <button className="outline-btn" onClick={signOut}>
                    <LogOut size={16} />
                    Sign out
                  </button>

                </div>

                <div className="admin-tabs">

                  <button
                    className={adminTab === 'products' ? 'active' : ''}
                    onClick={() => setAdminTab('products')}
                  >
                    <Package size={16} />
                    Products
                  </button>

                  <button
                    className={adminTab === 'orders' ? 'active' : ''}
                    onClick={async () => {
                      setAdminTab('orders');
                      await loadOrders();
                    }}
                  >
                    <LayoutDashboard size={16} />
                    Orders ({orders.length})
                  </button>

                </div>

                {adminTab === 'products' ? (

                  <div className="admin-content">

                    <form
                      className="product-editor"
                      onSubmit={saveProduct}
                    >

                      <h3>
                        {editing ? 'Edit product' : 'Add a product'}
                      </h3>

                      <div className="editor-grid">

                        <label>
                          Product name

                          <input
                            required
                            value={productForm.name}
                            onChange={e => field('name', e.target.value)}
                          />
                        </label>

                        <label>
                          Category

                          <input
                            required
                            value={productForm.category}
                            onChange={e => field('category', e.target.value)}
                          />
                        </label>

                        <label>
                          Price (BDT)

                          <input
                            required
                            type="number"
                            min="0"
                            step="1"
                            value={productForm.price}
                            onChange={e => field('price', e.target.value)}
                          />
                        </label>

                        <label>
                          Image URL (optional)

                          <input
                            value={productForm.image_url}
                            onChange={e => field('image_url', e.target.value)}
                            placeholder="https://..."
                          />
                        </label>

                        <label className="wide">
                          Description

                          <textarea
                            value={productForm.description}
                            onChange={e =>
                              field('description', e.target.value)
                            }
                          />
                        </label>

                        <label className="file-label wide">

                          <ImagePlus size={17} />
                          Upload image

                          <input
                            type="file"
                            accept="image/*"
                            onChange={e =>
                              setImageFile(e.target.files?.[0] || null)
                            }
                          />

                          <small>
                            {imageFile?.name ||
                              'Choose an image from your device'}
                          </small>

                        </label>

                        <label className="check-label">

                          <input
                            type="checkbox"
                            checked={productForm.featured}
                            onChange={e =>
                              field('featured', e.target.checked)
                            }
                          />

                          Mark as featured

                        </label>

                      </div>

                      <div className="editor-actions">

                        <button className="gold-btn" disabled={busy}>
                          {editing ? 'SAVE CHANGES' : 'ADD PRODUCT'}
                          <Plus size={16} />
                        </button>

                        {editing && (
                          <button
                            type="button"
                            className="outline-btn"
                            onClick={() => {
                              setEditing(null);
                              setImageFile(null);

                              setProductForm({
                                name: '',
                                category: 'General',
                                price: '',
                                description: '',
                                image_url: '',
                                featured: false
                              });
                            }}
                          >
                            Cancel
                          </button>
                        )}

                      </div>

                    </form>

                    <div className="admin-list">

                      <h3>Product catalogue</h3>

                      {products.map(p => (
                        <div className="admin-row" key={p.id}>

                          <img src={p.image_url} alt="" />

                          <div>
                            <b>{p.name}</b>
                            <small>
                              {p.category} · {money(p.price)}
                            </small>
                          </div>

                          <button
                            onClick={() => editProduct(p)}
                            title="Edit"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            onClick={() => deleteProduct(p.id)}
                            title="Delete"
                          >
                            <Trash2 size={16} />
                          </button>

                        </div>
                      ))}

                    </div>

                  </div>

                ) : (

                  <div className="admin-content">

                    <div className="admin-list">

                      <h3>Customer orders</h3>

                      {orders.length ? (

                        orders.map(o => (
                          <div className="order-admin-card" key={o.id}>

                            <div className="order-admin-head">
                              <b>{o.customer_name}</b>
                              <span>{money(o.total)}</span>
                            </div>

                            <small>
                              {o.phone} · {o.address}
                            </small>

                            <small>
                              Order #{String(o.id).slice(0, 8)}
                              {' · '}
                              {new Date(o.created_at).toLocaleString()}
                            </small>

                            <div className="order-status">

                              <select
                                value={o.status}
                                onChange={e =>
                                  updateOrder(o.id, e.target.value)
                                }
                              >
                                <option value="pending">Pending</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="processing">Processing</option>
                                <option value="shipped">Shipped</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>

                            </div>

                            {o.items?.map((it, index) => (
                              <small key={index}>
                                {it.product_name} × {it.quantity}
                                {' — '}
                                {money(it.unit_price * it.quantity)}
                              </small>
                            ))}

                          </div>
                        ))

                      ) : (

                        <div className="empty-state">
                          No orders have arrived yet.
                        </div>

                      )}

                    </div>

                  </div>

                )}

              </>

            )}

          </section>

        </div>
      )}

      {/* PRODUCT IMAGE ZOOM */}

      {zoomImage && (
        <div
          className="image-zoom-overlay"
          onClick={() => setZoomImage(null)}
        >

          <button
            className="image-zoom-close"
            onClick={() => setZoomImage(null)}
            aria-label="Close image"
          >
            <X size={28} />
          </button>

          <img
            src={zoomImage}
            alt="Product zoom"
            onClick={e => e.stopPropagation()}
          />

        </div>
      )}

    </div>
  );
}

export default App;
