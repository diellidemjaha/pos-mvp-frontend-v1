import "./App.css";
import { useState } from "react";
import Login from "./pages/Login";
import Pos from "./pages/Pos";
import OrderHistory from "./pages/OrderHistory";
import ProductManager from "./pages/ManageProducts";

function App() {
  const [loggedIn, setLoggedIn] = useState(
    !!localStorage.getItem("token")
  );

  const [screen, setScreen] = useState("pos"); // pos | history | products
  const [receipt, setReceipt] = useState(null);

  // If not logged in → show login
  if (!loggedIn) {
    return <Login onSuccess={() => setLoggedIn(true)} />;
  }

  return (
    <>
      {/* TOP NAV */}
      <div
        style={{
          display: "flex",
          gap: 10,
          padding: 12,
          borderBottom: "1px solid #e5e7eb",
          background: "#fff",
        }}
      >
        <button onClick={() => setScreen("pos")}>POS</button>
        <button onClick={() => setScreen("history")}>History</button>
        <button onClick={() => setScreen("products")}>Products</button>

        <button
          style={{ marginLeft: "auto" }}
          onClick={() => {
            localStorage.removeItem("token");
            window.location.reload();
          }}
        >
          Logout
        </button>
      </div>

      {/* SCREENS */}
      {screen === "pos" && (
        <Pos receipt={receipt} setReceipt={setReceipt} />
      )}

      {screen === "history" && (
        <OrderHistory
          onSelectOrder={(order) => {
            setReceipt({
              date: new Date(order.created_at).toLocaleString(),
              items: order.items.map((item) => ({
                id: item.id,
                name: item.product.name,
                qty: item.qty,
                price: item.price,
              })),
              total: order.total,
            });

            setScreen("pos");
          }}
        />
      )}

      {screen === "products" && <ProductManager />}
    </>
  );
}

export default App;
