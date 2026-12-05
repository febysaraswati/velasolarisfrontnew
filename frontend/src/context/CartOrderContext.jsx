import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest, mapCartItemFromApi, mapOrderFromApi } from "../utils/api";
import { useAuth } from "./AuthContext";
import { useCatalog } from "./CatalogContext";

const CartOrderContext = createContext(null);

const loadStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

export function CartOrderProvider({ children }) {
  const { currentUser } = useAuth();
  const { refreshProducts } = useCatalog();

  const [cart, setCart] = useState(() => loadStorage("vs_cart", []));
  const [orders, setOrders] = useState(() => loadStorage("vs_orders", []));

  useEffect(() => {
    localStorage.setItem("vs_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("vs_orders", JSON.stringify(orders));
  }, [orders]);

  const refreshCart = useCallback(async () => {
    const cartRes = await apiRequest("/api/cart");
    const mappedCart = (cartRes.cart?.items || []).map(mapCartItemFromApi);
    setCart(mappedCart);
    return mappedCart;
  }, []);

  const loadUserCartAndOrders = useCallback(async () => {
    const [cartRes, ordersRes] = await Promise.all([
      apiRequest("/api/cart"),
      apiRequest("/api/orders"),
    ]);
    setCart((cartRes.cart?.items || []).map(mapCartItemFromApi));
    setOrders((ordersRes.orders?.data || []).map(mapOrderFromApi));
  }, []);

  useEffect(() => {
    if (!currentUser || !localStorage.getItem("vs_token")) {
      setCart([]);
      setOrders([]);
      return;
    }

    loadUserCartAndOrders().catch((err) =>
      console.error("Gagal memuat keranjang/pesanan:", err)
    );
  }, [currentUser, loadUserCartAndOrders]);

  const addToCart = async (product, qty = 1) => {
    if (!localStorage.getItem("vs_token")) {
      alert(
        "Silakan Masuk atau Daftar akun terlebih dahulu untuk menambah ke keranjang."
      );
      return;
    }
    try {
      await apiRequest("/api/cart", {
        method: "POST",
        body: JSON.stringify({ product_id: product.id, quantity: qty }),
      });
      await refreshCart();
    } catch (err) {
      alert(err.message);
    }
  };

  const updateCartQty = async (productId, qty) => {
    const target = cart.find((item) => item.product.id === productId);
    if (!target?.cart_item_id) return;

    try {
      if (qty <= 0) {
        await apiRequest(`/api/cart/items/${target.cart_item_id}`, {
          method: "DELETE",
        });
      } else {
        await apiRequest(`/api/cart/items/${target.cart_item_id}`, {
          method: "PUT",
          body: JSON.stringify({
            quantity: Math.min(target.product.stock, qty),
          }),
        });
      }
      await refreshCart();
    } catch (err) {
      alert(err.message);
    }
  };

  const createOrder = async ({
    customerName,
    phone,
    address,
    city,
    province,
    postalCode,
    paymentMethod,
    notes,
  }) => {
    const res = await apiRequest("/api/checkout", {
      method: "POST",
      body: JSON.stringify({
        customer_name: customerName,
        phone,
        address,
        city,
        province,
        postal_code: postalCode,
        payment_method: paymentMethod || "transfer_manual",
        notes,
      }),
    });

    const newOrder = mapOrderFromApi(res.order);
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);

    await refreshProducts();

    return { ok: true, order: newOrder };
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <CartOrderContext.Provider
      value={{
        cart,
        setCart,
        cartCount,
        orders,
        setOrders,
        refreshCart,
        loadUserCartAndOrders,
        addToCart,
        updateCartQty,
        createOrder,
        updateOrderStatus,
      }}
    >
      {children}
    </CartOrderContext.Provider>
  );
}

export const useCartOrder = () => useContext(CartOrderContext);