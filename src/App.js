import React, { useState } from 'react';
import './App.css';

const PRODUCTS = [
  {
    id: 1,
    name: 'عطر لوكسميلا رويال عود',
    category: 'عطور',
    price: 12500,
    image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=600&q=80',
    description: 'مزيج فاخر من العود المعتق والفانيليا الدافئة يدوم طويلاً.'
  },
  {
    id: 2,
    name: 'سيروم النضارة بالذهب عيار 24',
    category: 'مستحضرات تجميل',
    price: 4800,
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
    description: 'تركيبة غنية لترطيب عميق وإشراقة فورية للبشرة.'
  },
  {
    id: 3,
    name: 'فستان سهرة حريري أسود',
    category: 'ملابس',
    price: 16000,
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=600&q=80',
    description: 'تصميم كلاسيكي أنيق بقماش حريري ناعم يناسب المناسبات الخاصة.'
  },
  {
    id: 4,
    name: 'أحمر شفاه مخملي - أحمر كلاسيكي',
    category: 'مستحضرات تجميل',
    price: 2900,
    image: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=600&q=80',
    description: 'لون غني وثابت بلمسة نهائية مخملية دون جفاف.'
  },
  {
    id: 5,
    name: 'عطر زهرة الياسمين والمسك',
    category: 'عطور',
    price: 9800,
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=600&q=80',
    description: 'عطر نهاري منعش بنفحات الأزهار البيضاء والمسك الأبيض.'
  },
  {
    id: 6,
    name: 'بليزر نسائي عصري باللون البيج',
    category: 'ملابس',
    price: 11200,
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=600&q=80',
    description: 'قصة عصرية مريحة مثالية للإطلالات الرسمية والكاجوال الأنيقة.'
  }
];

const CATEGORIES = ['الكل', 'مستحضرات تجميل', 'ملابس', 'عطور'];

export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const filteredProducts = PRODUCTS.filter((product) => {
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

  return (
    <div>
      {/* الشريط العلوي */}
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

      {/* الواجهة الرئيسية */}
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

      {/* قسم المنتجات */}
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
                  <span className="price">{product.price.toLocaleString()} د.ج</span>
                  <button className="add-btn" onClick={() => addToCart(product)}>
                    أضف للسلة
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* سلة المشتريات */}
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
              <div className="cart-footer">
                <div className="total-row">
                  <span>المجموع الإجمالي:</span>
                  <span style={{ color: '#b45309' }}>{totalPrice.toLocaleString()} د.ج</span>
                </div>
                <button
                  className="checkout-btn"
                  onClick={() => {
                    alert('شكراً لتسوقك من Luxmila! تم استلام طلبك بنجاح.');
                    setCart([]);
                    setIsCartOpen(false);
                  }}
                >
                  إتمام الطلب
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* التذييل */}
      <footer className="footer">
        <h4>LUXMILA</h4>
        <p>© 2026 جميع الحقوق محفوظة لمتجر لوكسميلا للأزياء والعطور ومستحضرات التجميل.</p>
      </footer>
    </div>

  );
}