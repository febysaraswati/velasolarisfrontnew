import { createContext, useContext, useEffect, useState } from "react";
import { INITIAL_PRODUCTS, INITIAL_REVIEWS } from "../data/velasolarisData";
import { apiRequest, mapProductFromApi, mapCartItemFromApi, mapOrderFromApi } from "../utils/api";

const StoreContext = createContext(null);

const loadStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const syncProductsWithInitial = (savedProducts, initialProducts) => {
  if (!Array.isArray(savedProducts) || savedProducts.length === 0) {
    return initialProducts;
  }

  const initialMap = new Map(initialProducts.map((item) => [item.id, item]));
  const merged = savedProducts.map((savedItem) => {
    const initialItem = initialMap.get(savedItem.id);
    if (!initialItem) return savedItem;

    return {
      ...initialItem,
      ...savedItem,
      price: initialItem.price,
      stock: typeof savedItem.stock === "number" ? savedItem.stock : initialItem.stock,
    };
  });

  initialProducts.forEach((initialItem) => {
    if (!merged.some((item) => item.id === initialItem.id)) {
      merged.push(initialItem);
    }
  });

  return merged;
};

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => {
    const saved = loadStorage("vs_products", INITIAL_PRODUCTS);
    return syncProductsWithInitial(saved, INITIAL_PRODUCTS);
  });
  const [cart, setCart] = useState(() => loadStorage("vs_cart", []));
  const [reviews, setReviews] = useState(() => loadStorage("vs_reviews", INITIAL_REVIEWS));
  const [orders, setOrders] = useState(() => loadStorage("vs_orders", []));
  const [consultations, setConsultations] = useState(() => loadStorage("vs_consultations", []));
  const [feedbacks, setFeedbacks] = useState(() => loadStorage("vs_feedbacks", []));
  const [users, setUsers] = useState(() => loadStorage("vs_users", []));
  const [currentUser, setCurrentUser] = useState(() => loadStorage("vs_auth_user", null));

  useEffect(() => localStorage.setItem("vs_products", JSON.stringify(products)), [products]);
  useEffect(() => localStorage.setItem("vs_cart", JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem("vs_reviews", JSON.stringify(reviews)), [reviews]);
  useEffect(() => localStorage.setItem("vs_orders", JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem("vs_consultations", JSON.stringify(consultations)), [consultations]);
  useEffect(() => localStorage.setItem("vs_feedbacks", JSON.stringify(feedbacks)), [feedbacks]);
  useEffect(() => localStorage.setItem("vs_users", JSON.stringify(users)), [users]);
  useEffect(() => localStorage.setItem("vs_auth_user", JSON.stringify(currentUser)), [currentUser]);
  useEffect(() => {
    apiRequest("/api/products")
      .then((res) => {
        const list = (res.data || []).map(mapProductFromApi);
        if (list.length > 0) setProducts(list);
      })
      .catch((err) => console.error("Gagal memuat produk:", err));
  }, []);
  useEffect(() => {
    const token = localStorage.getItem("vs_token");
    if (!token) {
      setCurrentUser(null);
      return;
    }
    apiRequest("/api/me")
      .then((res) => setCurrentUser(res.user))
      .catch(() => {
        localStorage.removeItem("vs_token");
        setCurrentUser(null);
      });
  }, []);

  const loadUserCartAndOrders = async () => {
    const [cartRes, ordersRes] = await Promise.all([
      apiRequest("/api/cart"),
      apiRequest("/api/orders"),
    ]);
    setCart((cartRes.cart?.items || []).map(mapCartItemFromApi));
    setOrders((ordersRes.orders?.data || []).map(mapOrderFromApi));
  };

  useEffect(() => {
    if (!currentUser || !localStorage.getItem("vs_token")) {
      setCart([]);
      setOrders([]);
      return;
    }
    loadUserCartAndOrders().catch((err) =>
      console.error("Gagal memuat keranjang/pesanan:", err)
    );
  }, [currentUser]);

  const registerUser = async ({ name, email, password, password_confirmation }) => {
    try {
      const res = await apiRequest("/api/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password, password_confirmation }),
      });
      localStorage.setItem("vs_token", res.token);
      setCurrentUser(res.user);
      return { ok: true, message: res.message };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const loginUser = async ({ email, password }) => {
    try {
      const res = await apiRequest("/api/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      localStorage.setItem("vs_token", res.token);
      setCurrentUser(res.user);
      return { ok: true, message: res.message, user: res.user };
    } catch (err) {
      return { ok: false, message: err.message };
    }
  };

  const logoutUser = async () => {
    try {
      await apiRequest("/api/logout", { method: "POST" });
    } catch {
      // Abaikan jika token sudah expired
    } finally {
      localStorage.removeItem("vs_token");
      setCurrentUser(null);
    }
  };

  const addToCart = async (product, qty = 1) => {
    if (!localStorage.getItem("vs_token")) {
      alert("Silakan Masuk atau Daftar akun terlebih dahulu untuk menambah ke keranjang.");
      return;
    }
    try {
      await apiRequest("/api/cart", {
        method: "POST",
        body: JSON.stringify({ product_id: product.id, quantity: qty }),
      });
      const cartRes = await apiRequest("/api/cart");
      setCart((cartRes.cart?.items || []).map(mapCartItemFromApi));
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
          body: JSON.stringify({ quantity: Math.min(target.product.stock, qty) }),
        });
      }
      const cartRes = await apiRequest("/api/cart");
      setCart((cartRes.cart?.items || []).map(mapCartItemFromApi));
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

    // Refresh stok produk terbaru dari database
    const prodRes = await apiRequest("/api/products");
    setProducts((prodRes.data || []).map(mapProductFromApi));

    return { ok: true, order: newOrder };
  };

  const addProduct = (payload) => {
    const newProduct = {
      ...payload,
      id: Date.now(),
    };
    setProducts((prev) => [...prev, newProduct]);
  };

  const updateProduct = (productId, payload) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === Number(productId) ? { ...p, ...payload } : p))
    );
  };

  const deleteProduct = (productId) => {
    setProducts((prev) => prev.filter((p) => p.id !== Number(productId)));
  };

  const updateOrderStatus = (orderId, status) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  const addReview = ({ productId, author, rating, comment }) => {
    setReviews((prev) => [
      {
        id: Date.now(),
        product_id: Number(productId),
        author,
        rating: Number(rating),
        comment,
        created_at: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
  };

  const deleteReview = (reviewId) => {
    setReviews((prev) => prev.filter((rev) => rev.id !== Number(reviewId)));
  };

  const addConsultation = (payload) => {
    setConsultations((prev) => [
      {
        id: Date.now(),
        status: "Baru",
        ...payload,
        created_at: new Date().toLocaleDateString("id-ID"),
      },
      ...prev,
    ]);
  };

  const updateConsultationStatus = (consultationId, status) => {
    setConsultations((prev) =>
      prev.map((c) => (c.id === Number(consultationId) ? { ...c, status } : c))
    );
  };

  const addFeedback = (payload) => {
    setFeedbacks((prev) => [
      { id: Date.now(), ...payload, created_at: new Date().toLocaleDateString("id-ID") },
      ...prev,
    ]);
  };

  const deleteFeedback = (feedbackId) => {
    setFeedbacks((prev) => prev.filter((f) => f.id !== Number(feedbackId)));
  };

  const resetStoreData = () => {
    localStorage.removeItem("vs_products");
    localStorage.removeItem("vs_cart");
    localStorage.removeItem("vs_reviews");
    localStorage.removeItem("vs_orders");
    localStorage.removeItem("vs_consultations");
    localStorage.removeItem("vs_feedbacks");
    setProducts(INITIAL_PRODUCTS);
    setCart([]);
    setReviews(INITIAL_REVIEWS);
    setOrders([]);
    setConsultations([]);
    setFeedbacks([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        cartCount,
        reviews,
        orders,
        consultations,
        feedbacks,
        users,
        currentUser,
        addToCart,
        updateCartQty,
        createOrder,
        addProduct,
        updateProduct,
        deleteProduct,
        updateOrderStatus,
        addReview,
        deleteReview,
        addConsultation,
        updateConsultationStatus,
        addFeedback,
        deleteFeedback,
        registerUser,
        loginUser,
        logoutUser,
        resetStoreData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => useContext(StoreContext);