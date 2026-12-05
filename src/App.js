import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import './App.css';

const CATEGORIES = ['الكل', 'مستحضرات تجميل', 'ملابس', 'عطور'];

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [wilaya, setWilaya] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('id', { ascending: true });

    if (error) {
      console.error('خطأ في جلب المنتجات:', error.message);
    } else {
      setProducts(data || []);
    }
    setLoading(false);
  }

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === 'الكل' || product.category === selectedCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  async function handleCheckout(e) {
    e.preventDefault();
    if (!customerName || !phone || !wilaya) return;

    setIsSubmitting(true);
    const { error } = await supabase.from('orders').insert([
      {
        customer_name: customerName,
        phone: phone,
        wilaya: wilaya,
        items: cart,
        total_price: totalPrice
      }
    ]);

    setIsSubmitting(false);

    if (error) {
      alert('حدث خطأ أثناء إرسال الطلب: ' + error.message);
    } else {
      alert('شكراً لتسوقك من Luxmila! تم تسجيل طلبك بنجاح.');
      setCart([]);
      setCustomerName('');
      setPhone('');
      setWilaya('');
      setIsCartOpen(false);
    }
  }

  return (
    <div>
      <header className="navbar">
        <div className="logo">
          <span>✦</span> LUXMILA
        </div>

        <div className="search-box">
          <span>🔍</span>
          <input
            type="text"
            placeholder="ابحثي عن عطر، فستان، أو مستحضر تجميل..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <button className="cart-btn" onClick={() => setIsCartOpen(true)}>
          🛍️
          {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
        </button>
      </header>

      <section className="hero">
        <span className="hero-tag">تشكيلة 2026 الحصرية</span>
        <h1>
          أناقتك تبدأ من <span>Luxmila</span>
        </h1>
        <p>
          اكتشفي عالماً يجمع بين سحر العطور الشرقية والفرنسية، أرقى الأزياء العصرية، ومستحضرات التجميل الفاخرة.
        </p>
        <a href="#products" className="hero-btn">
          تسوقي الآن
        </a>
      </section>

      <main id="products" className="container">
        <div className="categories">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`cat-btn ${selectedCategory === category ? 'active' : ''}`}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <p style={{ textAlign: 'center', fontSize: '1.2rem', color: '#78716c' }}>
            جاري تحميل منتجات Luxmila...
          </p>
        ) : (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <div key={product.id} className="product-card">
                <div className="product-img-wrap">
                  <img src={product.image} alt={product.name} />
                  <span className="product-badge">{product.category}</span>
                </div>

                <div className="product-info">
                  <div>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                  </div>

                  <div className="product-footer">
                    <span className="price">{Number(product.price).toLocaleString()} د.ج</span>
                    <button className="add-btn" onClick={() => addToCart(product)}>
                      أضف للسلة
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {isCartOpen && (
        <div className="cart-overlay" onClick={() => setIsCartOpen(false)}>
          <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="cart-header">
              <h3>سلة المشتريات ({totalItems})</h3>
              <button className="close-btn" onClick={() => setIsCartOpen(false)}>
                ✕
              </button>
            </div>

            <div className="cart-items">
              {cart.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#a8a29e', marginTop: '4rem' }}>
                  سلة المشتريات فارغة حالياً.
                </p>
              ) : (
                cart.map((item) => (
                  <div key={item.id} className="cart-item">
                    <img src={item.image} alt={item.name} />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: '0.95rem' }}>{item.name}</h4>
                      <span style={{ color: '#b45309', fontWeight: 'bold', fontSize: '0.9rem' }}>
                        {(item.price * item.quantity).toLocaleString()} د.ج
                      </span>
                      <div className="qty-controls">
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, -1)}>
                          -
                        </button>
                        <span>{item.quantity}</span>
                        <button className="qty-btn" onClick={() => updateQuantity(item.id, 1)}>
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <form className="cart-footer" onSubmit={handleCheckout}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                  <input
                    type="text"
                    placeholder="الاسم الكامل"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    style={inputStyle}
                    required
                  />
                  <input
                    type="tel"
                    placeholder="رقم الهاتف"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={inputStyle}
                    required
                  />
                  <input
                    type="text"
                    placeholder="الولاية"
                    value={wilaya}
                    onChange={(e) => setWilaya(e.target.value)}
                    style={inputStyle}
                    required
                  />
                </div>

                <div className="total-row">
                  <span>المجموع الإجمالي:</span>
                  <span style={{ color: '#b45309' }}>{totalPrice.toLocaleString()} د.ج</span>
                </div>

                <button type="submit" className="checkout-btn" disabled={isSubmitting}>
                  {isSubmitting ? 'جاري إرسال الطلب...' : 'تأكيد الطلب الآن'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <footer className="footer">
        <h4>LUXMILA</h4>
        <p>© 2026 جميع الحقوق محفوظة لمتجر لوكسميلا للأزياء والعطور ومستحضرات التجميل.</p>
      </footer>
    </div>
  );
}

const inputStyle = {
  padding: '0.6rem 0.8rem',
  borderRadius: '8px',
  border: '1px solid #d6d3d1',
  fontFamily: 'Cairo, sans-serif',
  fontSize: '0.9rem',
  outline: 'none'
};


