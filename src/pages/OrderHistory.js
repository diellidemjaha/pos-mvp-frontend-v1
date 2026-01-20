import { useEffect, useState } from "react";
import api from "../api/api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";


export default function OrderHistory({ onSelectOrder }) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/orders").then((res) => setOrders(res.data));
  }, []);

function exportPDF(order) {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("POS MVP - Receipt", 14, 15);

  doc.setFontSize(10);
  doc.text(`Order #: ${order.order_no}`, 14, 25);
  doc.text(
    `Date: ${new Date(order.created_at).toLocaleString()}`,
    14,
    32
  );

  const rows = order.items.map((item) => [
    item.product.name,
    item.qty,
    `€ ${Number(item.price).toFixed(2)}`,
    `€ ${(item.qty * item.price).toFixed(2)}`,
  ]);

  autoTable(doc, {
    startY: 40,
    head: [["Product", "Qty", "Price", "Total"]],
    body: rows,
  });

  doc.text(
    `Total: € ${Number(order.total).toFixed(2)}`,
    14,
    doc.lastAutoTable.finalY + 10
  );

  doc.save(`order-${order.order_no}.pdf`);
}


  return (
    <div style={{ padding: 24 }}>
      <h2>Order History</h2>

      {orders.map((order) => (
        <div
          key={order.id}
          style={{
            padding: 14,
            marginBottom: 12,
            background: "#fff",
            borderRadius: 8,
            boxShadow: "0 2px 6px rgba(0,0,0,0.06)",
          }}
        >
          <div
            onClick={() => onSelectOrder(order)}
            style={{ cursor: "pointer" }}
          >
            <strong>{order.order_no}</strong>
            <div>Total: € {Number(order.total).toFixed(2)}</div>
            <small>
              {new Date(order.created_at).toLocaleString()}
            </small>
          </div>

          <div style={{ marginTop: 10 }}>
            <button
              onClick={() => exportPDF(order)}
              style={{ padding: "6px 10px" }}
            >
              Export PDF
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
