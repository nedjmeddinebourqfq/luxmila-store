import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import './App.css';

const CATEGORIES = ['الكل', 'مستحضرات تجميل', 'ملابس', 'عطور'];
const ADMIN_PASSWORD = 'luxmila2026';

export default function App() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('الكل');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // حالات الطلب
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [wilaya, setWilaya] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // حالات لوحة الإدارة (Admin)
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminPassInput, setAdminPassInput] = useState('');
  const [adminTab, setAdminTab] = useState('orders'); // 'orders' | 'add-product'

  // حالات نموذج إضافة منتج جديد
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('عطور');
  const [newPrice, setNewPrice] = useState('');
  const [newImage, setNewImage] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [isAddingProduct, setIsAddingProduct] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('id', { ascending: false });

    if (error) {
      console.error('خطأ في جلب المنتجات:', error.message);
    } else {
      setProducts(data || []);
    }
    setLoading(false);
  }

  async function fetchOrders() {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('خطأ في جلب الطلبات:', error.message);
    } else {
      setOrders(data || []);
    }
  }

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminPassInput === ADMIN_PASSWORD) {
      setIsAdminAuthenticated(true);
      setAdminPassInput('');
      fetchOrders();
    } else {
      alert('كلمة المرور غير صحيحة!');
    }
  };

  async function handleAddProduct(e) {
    e.preventDefault();
    if (!newName || !newPrice || !newImage) return;

    setIsAddingProduct(true);
    const { error } = await supabase.from('products').insert([
      {
        name: newName,
        category: newCategory,
        price: Number(newPrice),
        image: newImage,
        description: newDescription
      }
    ]);

    setIsAddingProduct(false);

    if (error) {
      alert('خطأ أثناء نشر المنتج: ' + error.message);
    } else {
      alert('تم نشر المنتج بنجاح في المتجر!');
      setNewName('');
      setNewPrice('');
      setNewImage('');
      setNewDescription('');
      fetchProducts();
    }
  }

  async function handleDeleteProduct(id) {
    if (!window.confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;

    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) {
      alert('تعذّر حذف المنتج: ' + error.message);
    } else {
      fetchProducts();
    }
  }

  async function handleDeleteOrder(id) {
    if (!window.confirm('هل تم معالجة هذا الطلب وتريد حذفه من القائمة؟')) return;

    const { error } = await supabase.from('orders').delete().eq('id', id);
    if (error) {
      alert('تعذّر حذف الطلب: ' + error.message);
    } else {
      fetchOrders();
    }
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
      if (isAdminAuthenticated) {
        fetchOrders();
      }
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button
            onClick={() => {
              const nextState = !isAdminOpen;
              setIsAdminOpen(nextState);
              if (nextState && isAdminAuthenticated) fetchOrders();
            }}
            style={{
              background: '#f5f5f4',
              border: '1px solid #d6d3d1',
              padding: '0.45rem 0.8rem',
              borderRadius: '8px',
              cursor: 'pointer',
              fontFamily: 'Cairo, sans-serif',
              fontSize: '0.85rem'
            }}
          >
            {isAdminOpen ? 'إغلاق الإدارة' : '⚙️ الإدارة'}
          </button>

          <button className="cart-btn" onClick={() => setIsCartOpen(true)}>
            🛍️
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </button>
        </div>
      </header>

      {/* لوحة الإدارة لصاحب المتجر */}
      {isAdminOpen && (
        <section
          style={{
            maxWidth: '850px',
            margin: '1.5rem auto',
            padding: '1.5rem',
            background: '#fafaf9',
            border: '1px solid #e7e5e4',
            borderRadius: '14px'
          }}
        >
          {!isAdminAuthenticated ? (
            <form onSubmit={handleAdminLogin} style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <input
                type="password"
                placeholder="أدخل كلمة مرور صاحب المتجر..."
                value={adminPassInput}
                onChange={(e) => setAdminPassInput(e.target.value)}
                style={{ ...inputStyle, flex: 1, maxWidth: '300px' }}
                required
              />
              <button type="submit" className="add-btn">
                دخول
              </button>
            </form>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '10px' }}>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => {
                      setAdminTab('orders');
                      fetchOrders();
                    }}
                    className={`cat-btn ${adminTab === 'orders' ? 'active' : ''}`}
                  >
                    📦 الطلبات الواردة ({orders.length})
                  </button>
                  <button
                    onClick={() => setAdminTab('add-product')}
                    className={`cat-btn ${adminTab === 'add-product' ? 'active' : ''}`}
                  >
                    ➕ إضافة منتج جديد
                  </button>
                </div>

                <button
                  onClick={() => setIsAdminAuthenticated(false)}
                  style={{ background: 'none', border: 'none', color: '#78716c', cursor: 'pointer', fontFamily: 'Cairo, sans-serif' }}
                >
                  تسجيل خروج
                </button>
              </div>

              {adminTab === 'orders' ? (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.8rem' }}>
                    <h3 style={{ margin: 0 }}>طلبات الزبائن</h3>
                    <button
                      onClick={fetchOrders}
                      style={{ background: '#e7e5e4', border: 'none', padding: '0.35rem 0.7rem', borderRadius: '6px', cursor: 'pointer', fontFamily: 'Cairo, sans-serif', fontSize: '0.8rem' }}
                    >
                      🔄 تحديث القائمة
                    </button>
                  </div>

                  {orders.length === 0 ? (
                    <p style={{ textAlign: 'center', color: '#78716c', padding: '1.5rem 0' }}>
                      لا توجد طلبات واردة حالياً.
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {orders.map((order) => (
                        <div
                          key={order.id}
                          style={{
                            background: '#ffffff',
                            border: '1px solid #e7e5e4',
                            borderRadius: '10px',
                            padding: '1rem'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                            <div>
                              <strong style={{ fontSize: '1rem' }}>👤 {order.customer_name}</strong>
                              <span style={{ marginRight: '12px', color: '#57534e', fontSize: '0.9rem' }}>
                                📞 {order.phone}
                              </span>
                              <span style={{ marginRight: '12px', color: '#57534e', fontSize: '0.9rem' }}>
                                📍 {order.wilaya}
                              </span>
                            </div>
                            <button
                              onClick={() => handleDeleteOrder(order.id)}
                              style={{
                                background: '#fee2e2',
                                color: '#b91c1c',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '0.25rem 0.6rem',
                                cursor: 'pointer',
                                fontSize: '0.8rem',
                                fontFamily: 'Cairo, sans-serif'
                              }}
                            >
                              حذف الطلب
                            </button>
                          </div>

                          <div style={{ background: '#fafaf9', padding: '0.6rem 0.8rem', borderRadius: '8px', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                            <strong>المنتجات المطلوبة:</strong>
                            <ul style={{ margin: '0.4rem 0 0 0', paddingRight: '1.2rem' }}>
                              {Array.isArray(order.items) &&
                                order.items.map((item, idx) => (
                                  <li key={idx}>
                                    {item.name} — الكمية: <strong>{item.quantity}</strong> ({(item.price * item.quantity).toLocaleString()} د.ج)
                                  </li>
                                ))}
                            </ul>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: '#78716c' }}>
                            <span>
                              التاريخ: {order.created_at ? new Date(order.created_at).toLocaleString('ar-DZ') : ''}
                            </span>
                            <span style={{ color: '#b45309', fontWeight: 'bold', fontSize: '0.95rem' }}>
                              المجموع: {Number(order.total_price).toLocaleString()} د.ج
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <h3 style={{ marginTop: 0, marginBottom: '1rem' }}>إضافة منتج جديد إلى Luxmila</h3>
                  <form onSubmit={handleAddProduct} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <input
                        type="text"
                        placeholder="اسم المنتج (مثلاً: عطر ليالي لوكسميلا)"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        style={inputStyle}
                        required
                      />
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        style={inputStyle}
                      >
                        <option value="عطور">عطور</option>
                        <option value="مستحضرات تجميل">مستحضرات تجميل</option>
                        <option value="ملابس">ملابس</option>
                      </select>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '10px' }}>
                      <input
                        type="number"
                        placeholder="السعر (د.ج)"
                        value={newPrice}
                        onChange={(e) => setNewPrice(e.target.value)}
                        style={inputStyle}
                        required
                      />
                      <input
                        type="url"
                        placeholder="رابط صورة المنتج (https://...)"
                        value={newImage}
                        onChange={(e) => setNewImage(e.target.value)}
                        style={inputStyle}
                        required
                      />
                    </div>

                    <textarea
                      placeholder="شرح ووصف المنتج للزوار..."
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      rows="3"
                      style={{ ...inputStyle, resize: 'vertical' }}
                      required
                    />

                    <button type="submit" className="checkout-btn" disabled={isAddingProduct}>
                      {isAddingProduct ? 'جاري النشر...' : 'نشر المنتج في المتجر'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}
        </section>
      )}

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
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {isAdminAuthenticated && (
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          style={{
                            background: '#fee2e2',
                            color: '#b91c1c',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '0.4rem 0.6rem',
                            cursor: 'pointer'
                          }}
                          title="حذف المنتج"
                        >
                          🗑️
                        </button>
                      )}
                      <button className="add-btn" onClick={() => addToCart(product)}>
                        أضف للسلة
                      </button>
                    </div>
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
