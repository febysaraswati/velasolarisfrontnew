import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { INITIAL_PRODUCTS, INITIAL_REVIEWS } from "../data/velasolarisData";
import { apiRequest, mapProductFromApi } from "../utils/api";

const CatalogContext = createContext(null);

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
      stock:
        typeof savedItem.stock === "number" ? savedItem.stock : initialItem.stock,
    };
  });

  initialProducts.forEach((initialItem) => {
    if (!merged.some((item) => item.id === initialItem.id)) {
      merged.push(initialItem);
    }
  });

  return merged;
};

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState(() => {
    const saved = loadStorage("vs_products", INITIAL_PRODUCTS);
    return syncProductsWithInitial(saved, INITIAL_PRODUCTS);
  });
  const [reviews, setReviews] = useState(() =>
    loadStorage("vs_reviews", INITIAL_REVIEWS)
  );

  useEffect(() => {
    localStorage.setItem("vs_products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("vs_reviews", JSON.stringify(reviews));
  }, [reviews]);

  const refreshProducts = useCallback(async () => {
    const res = await apiRequest("/api/products");
    const list = (res.data || []).map(mapProductFromApi);
    if (list.length > 0) {
      setProducts(list);
    }
    return list;
  }, []);

  useEffect(() => {
    refreshProducts().catch((err) =>
      console.error("Gagal memuat produk:", err)
    );
  }, [refreshProducts]);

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

  return (
    <CatalogContext.Provider
      value={{
        products,
        setProducts,
        reviews,
        setReviews,
        refreshProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        addReview,
        deleteReview,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export const useCatalog = () => useContext(CatalogContext);