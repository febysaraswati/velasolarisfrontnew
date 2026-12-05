import { createContext, useContext } from "react";
import { INITIAL_PRODUCTS, INITIAL_REVIEWS } from "../data/velasolarisData";
import { AuthProvider, useAuth } from "./AuthContext";
import { CatalogProvider, useCatalog } from "./CatalogContext";
import { CartOrderProvider, useCartOrder } from "./CartOrderContext";
import { EngagementProvider, useEngagement } from "./EngagementContext";

const StoreContext = createContext(null);

function StoreBridge({ children }) {
  const auth = useAuth();
  const catalog = useCatalog();
  const cartOrder = useCartOrder();
  const engagement = useEngagement();

  const resetStoreData = () => {
    localStorage.removeItem("vs_products");
    localStorage.removeItem("vs_cart");
    localStorage.removeItem("vs_reviews");
    localStorage.removeItem("vs_orders");
    localStorage.removeItem("vs_consultations");
    localStorage.removeItem("vs_feedbacks");

    catalog.setProducts(INITIAL_PRODUCTS);
    catalog.setReviews(INITIAL_REVIEWS);
    cartOrder.setCart([]);
    cartOrder.setOrders([]);
    engagement.setConsultations([]);
    engagement.setFeedbacks([]);
  };

  return (
    <StoreContext.Provider
      value={{
        ...auth,
        ...catalog,
        ...cartOrder,
        ...engagement,
        resetStoreData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function StoreProvider({ children }) {
  return (
    <AuthProvider>
      <CatalogProvider>
        <CartOrderProvider>
          <EngagementProvider>
            <StoreBridge>{children}</StoreBridge>
          </EngagementProvider>
        </CartOrderProvider>
      </CatalogProvider>
    </AuthProvider>
  );
}

export const useStore = () => useContext(StoreContext);
export { useAuth, useCatalog, useCartOrder, useEngagement };