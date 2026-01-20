import { useState } from "react";
import api from "../api/api";

export default function AddProductModal({ categories, onClose, onCreated }) {
  const [form, setForm] = useState({
    name: "",
    price: "",
    stock: "",
    category_id: "",
  });

  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!form.name || !form.price || !form.stock) return alert("Fill all fields");

    setLoading(true);
    try {
      await api.post("/products", {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      });

      onCreated(); // refresh products
      onClose();
    } catch (e) {
      alert("Failed to create product");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={overlay}>
      <div style={modal}>
        <h3>Add Product</h3>

        <input placeholder="Product name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <input type="number" placeholder="Price (€)"
          value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })}
        />

        <input type="number" placeholder="Stock"
          value={form.stock}
          onChange={(e) => setForm({ ...form, stock: e.target.value })}
        />

        <select
          value={form.category_id}
          onChange={(e) => setForm({ ...form, category_id: e.target.value })}
        >
          <option value="">No category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>

        <button onClick={submit} disabled={loading}>
          {loading ? "Saving..." : "Save"}
        </button>

        <button onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

const overlay = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.4)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const modal = {
  background: "#fff",
  padding: 20,
  borderRadius: 8,
  width: 320,
  display: "flex",
  flexDirection: "column",
  gap: 10,
};
