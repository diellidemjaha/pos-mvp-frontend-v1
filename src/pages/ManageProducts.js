import { useEffect, useMemo, useState } from "react";
import api from "../api/api";

export default function ManageProducts() {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState("");
  const [savingId, setSavingId] = useState(null);

  async function loadProducts() {
    const res = await api.get("/products");
    setProducts(res.data);
  }

  useEffect(() => {
    loadProducts();
  }, []);

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return products;
    return products.filter((p) =>
      `${p.name} ${p.sku}`.toLowerCase().includes(s)
    );
  }, [products, q]);

  function updateLocal(id, patch) {
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch, _dirty: true } : p))
    );
  }

  async function saveRow(p) {
    setSavingId(p.id);
    try {
      const payload = {
        price: Number(p.price),
        stock: Number(p.stock),
      };

      const res = await api.put(`/products/${p.id}`, payload);

      // Replace row with server truth + remove dirty flag
      setProducts((prev) =>
        prev.map((x) => (x.id === p.id ? { ...res.data, _dirty: false } : x))
      );

      window.desktop?.notify?.("Saved", `${res.data.name} updated`);
    } catch (e) {
      console.error(e);
      alert("Save failed. Check console/network tab.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div style={{ padding: 24, background: "#f4f6f8", minHeight: "calc(100vh - 52px)" }}>
      <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Manage Products</h2>

        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or SKU…"
          style={{
            marginLeft: 16,
            flex: 1,
            padding: "10px 12px",
            borderRadius: 10,
            border: "1px solid #d1d5db",
          }}
        />

        <button onClick={loadProducts} style={{ padding: "10px 12px" }}>
          Refresh
        </button>
      </div>

      <div style={{ background: "#fff", borderRadius: 12, overflow: "hidden", boxShadow: "0 4px 12px rgba(0,0,0,0.06)" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "140px 1fr 140px 140px 140px",
            padding: 12,
            borderBottom: "1px solid #e5e7eb",
            fontWeight: 700,
            background: "#fafafa",
          }}
        >
          <div>SKU</div>
          <div>Product</div>
          <div>Price (€)</div>
          <div>Stock</div>
          <div>Action</div>
        </div>

        {filtered.map((p) => (
          <div
            key={p.id}
            style={{
              display: "grid",
              gridTemplateColumns: "140px 1fr 140px 140px 140px",
              padding: 12,
              borderBottom: "1px solid #f3f4f6",
              alignItems: "center",
              opacity: savingId === p.id ? 0.6 : 1,
            }}
          >
            <div style={{ fontFamily: "monospace" }}>{p.sku}</div>

            <div>
              <div style={{ fontWeight: 600 }}>{p.name}</div>
              <small style={{ color: "#6b7280" }}>ID: {p.id}</small>
              {p._dirty && (
                <span
                  style={{
                    marginLeft: 10,
                    padding: "2px 8px",
                    borderRadius: 999,
                    background: "#FEF3C7",
                    fontSize: 12,
                  }}
                >
                  unsaved
                </span>
              )}
            </div>

            <input
              type="number"
              step="0.01"
              value={p.price}
              onChange={(e) => updateLocal(p.id, { price: e.target.value })}
              style={{
                padding: "8px 10px",
                borderRadius: 10,
                border: "1px solid #d1d5db",
              }}
            />

            <input
              type="number"
              value={p.stock}
              onChange={(e) => updateLocal(p.id, { stock: e.target.value })}
              style={{
                padding: "8px 10px",
                borderRadius: 10,
                border: "1px solid #d1d5db",
              }}
            />

            <button
              onClick={() => saveRow(p)}
              disabled={savingId === p.id}
              style={{
                padding: "10px 12px",
                borderRadius: 10,
                border: "1px solid #111827",
                background: "#111827",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              {savingId === p.id ? "Saving..." : "Save"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
