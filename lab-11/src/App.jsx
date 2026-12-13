import { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:3000/api';

export default function App() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, ordRes] = await Promise.all([
        fetch(`${API_BASE}/products`).then((r) => r.json()),
        fetch(`${API_BASE}/orders`).then((r) => r.json()),
      ]);
      setProducts(Array.isArray(prodRes) ? prodRes : prodRes.data ?? []);
      setOrders(Array.isArray(ordRes) ? ordRes : ordRes.data ?? []);
    } catch {
      setStatus('Backend not reachable at http://localhost:3000/api');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.id === product.id ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const placeOrder = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || cart.length === 0) return;
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          items: cart.map((c) => ({
            productId: c.id,
            name: c.name,
            qty: c.qty,
            price: c.price,
          })),
          total,
        }),
      });
      if (!res.ok) throw new Error('Order failed');
      setCart([]);
      setCustomerName('');
      setStatus('Order placed successfully!');
      await loadData();
    } catch {
      setStatus('Failed to place order.');
    }
  };

  return (
    <div className="container">
      <header className="header">
        <h1>ShopEasy Store</h1>
        <span className="badge">React + NestJS</span>
      </header>

      {status && <div className="banner">{status}</div>}

      <div className="grid">
        <section className="card">
          <h2>Products</h2>
          {loading ? (
            <p>Loading products...</p>
          ) : products.length === 0 ? (
            <p>No products found.</p>
          ) : (
            <div className="product-list">
              {products.map((p) => (
                <div key={p.id} className="product-item">
                  <div>
                    <strong>{p.name}</strong>
                    <p className="muted">${p.price}</p>
                  </div>
                  <button onClick={() => addToCart(p)}>Add to Cart</button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <h2>Cart ({cart.reduce((s, i) => s + i.qty, 0)})</h2>
          {cart.length === 0 ? (
            <p className="muted">Your cart is empty.</p>
          ) : (
            <>
              <ul className="cart-list">
                {cart.map((item) => (
                  <li key={item.id}>
                    <span>
                      {item.name} x {item.qty} (${item.price * item.qty})
                    </span>
                    <button
                      className="btn-secondary"
                      onClick={() => removeFromCart(item.id)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
              <p className="total">Total: ${total}</p>
              <form onSubmit={placeOrder} className="checkout-form">
                <input
                  type="text"
                  placeholder="Your Name"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
                <button type="submit">Place Order</button>
              </form>
            </>
          )}
        </section>
      </div>

      <section className="card orders-section">
        <h2>Recent Orders</h2>
        {orders.length === 0 ? (
          <p className="muted">No orders yet.</p>
        ) : (
          <ul className="order-list">
            {orders.map((o, idx) => (
              <li key={o.id ?? idx}>
                <strong>Order #{o.id ?? idx + 1}</strong> —{' '}
                {o.customerName ?? 'Customer'} — Total: ${o.total ?? 0}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
