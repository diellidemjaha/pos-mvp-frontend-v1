import { useEffect, useState } from "react";
import api from "../api/api";
import AddProductModal from "../components/AddProductModal";

export default function Pos({ receipt, setReceipt }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAddProduct, setShowAddProduct] = useState(false);

  /* ----------------------------
     LOAD / SAVE CART
  -----------------------------*/
  useEffect(() => {
    const saved = localStorage.getItem("pos_cart");
    if (saved) setCart(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("pos_cart", JSON.stringify(cart));
  }, [cart]);

  /* ----------------------------
     LOAD CATEGORIES
  -----------------------------*/
  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data));
  }, []);

  /* ----------------------------
     LOAD PRODUCTS
  -----------------------------*/
  async function fetchProducts(categoryId = "all") {
    const url =
      categoryId === "all"
        ? "/products"
        : `/products?category_id=${categoryId}`;

    const res = await api.get(url);
    setProducts(res.data);
  }

  useEffect(() => {
    fetchProducts(activeCategory);
  }, [activeCategory]);

  /* ----------------------------
     CART LOGIC
  -----------------------------*/
  function addToCart(product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  }

  function cartTotal() {
    return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  }

  /* ----------------------------
     CHECKOUT
  -----------------------------*/
  async function checkout() {
    if (cart.length === 0 || loading) return;

    const cartSnapshot = [...cart];
    setLoading(true);

    try {
      await api.post("/orders", {
        items: cartSnapshot.map((i) => ({
          product_id: i.id,
          qty: i.qty,
        })),
      });

      await fetchProducts(activeCategory);

      setReceipt({
        date: new Date().toLocaleString(),
        items: cartSnapshot,
        total: cartSnapshot.reduce(
          (sum, i) => sum + i.price * i.qty,
          0
        ),
      });

      setCart([]);
      localStorage.removeItem("pos_cart");

      window.desktop?.notify(
        "Order Completed",
        "The order was successfully created"
      );
    } catch (err) {
      console.error("Checkout failed:", err);
      alert("Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  /* ----------------------------
     UI
  -----------------------------*/
  return (
    <>
      {/* CATEGORY FILTER + ADD PRODUCT */}
      <div
        style={{
          display: "flex",
          gap: 10,
          padding: 16,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <button
          onClick={() => setActiveCategory("all")}
          style={{
            padding: "8px 12px",
            borderRadius: 999,
            background: activeCategory === "all" ? "#111827" : "#fff",
            color: activeCategory === "all" ? "#fff" : "#111827",
            border: "1px solid #ddd",
          }}
        >
          All
        </button>

        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setActiveCategory(c.id)}
            style={{
              padding: "8px 12px",
              borderRadius: 999,
              background: activeCategory === c.id ? "#111827" : "#fff",
              color: activeCategory === c.id ? "#fff" : "#111827",
              border: "1px solid #ddd",
            }}
          >
            {c.name}
          </button>
        ))}

        {/* ADD PRODUCT */}
        <button
          onClick={() => setShowAddProduct(true)}
          style={{
            marginLeft: "auto",
            padding: "8px 14px",
            background: "#16a34a",
            color: "#fff",
            borderRadius: 8,
            border: "none",
            cursor: "pointer",
          }}
        >
          + Add Product
        </button>
      </div>

      {/* MAIN LAYOUT */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 340px",
          height: "calc(100vh - 120px)",
          background: "#f4f6f8",
        }}
      >
        {/* PRODUCTS */}
        <div style={{ padding: 24, overflowY: "auto" }}>
          <h2>Point of Sale</h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
              gap: 20,
            }}
          >
            {products.map((p) => (
              <div
                key={p.id}
                onClick={() => p.stock > 0 && addToCart(p)}
                style={{
                  background: "#fff",
                  borderRadius: 12,
                  padding: 16,
                  boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
                  cursor: p.stock === 0 ? "not-allowed" : "pointer",
                  opacity: p.stock === 0 ? 0.4 : 1,
                }}
              >
                <strong>{p.name}</strong>
                <div>€ {p.price}</div>
                <small>Stock: {p.stock}</small>
              </div>
            ))}
          </div>
        </div>

        {/* CART */}
        <div style={{ background: "#fff", padding: 20 }}>
          <h3>Cart</h3>

          {cart.length === 0 && <p>No items</p>}

          {cart.map((item) => (
            <div key={item.id}>
              {item.name} × {item.qty} — €
              {(item.price * item.qty).toFixed(2)}
            </div>
          ))}

          <hr />
          <strong>Total: € {cartTotal().toFixed(2)}</strong>

          <button
            onClick={checkout}
            disabled={loading || cart.length === 0}
            style={{ width: "100%", marginTop: 12 }}
          >
            {loading ? "Processing..." : "Checkout"}
          </button>
        </div>
      </div>

      {/* RECEIPT MODAL */}
      {receipt && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.4)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              background: "#fff",
              width: 320,
              padding: 20,
              fontFamily: "monospace",
            }}
          >
            <h3>POS MVP</h3>
            <small>{receipt.date}</small>

            <hr />

            {receipt.items.map((i) => (
              <div key={i.id}>
                {i.name} × {i.qty} — €
                {(i.price * i.qty).toFixed(2)}
              </div>
            ))}

            <hr />
            <strong>Total: € {receipt.total.toFixed(2)}</strong>

            <button
              style={{ width: "100%", marginTop: 12 }}
              onClick={() => setReceipt(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* ADD PRODUCT MODAL */}
      {showAddProduct && (
        <AddProductModal
          categories={categories}
          onClose={() => setShowAddProduct(false)}
          onCreated={() => fetchProducts(activeCategory)}
        />
      )}
    </>
  );
}
