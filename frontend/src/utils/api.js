export async function apiRequest(path, options = {}) {
    const token = localStorage.getItem("vs_token");
    const headers = {
        Accept: "application/json",
        ...(options.body instanceof FormData
            ? {}
            : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const res = await fetch(path, { ...options, headers });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        throw new Error(data.message || "Terjadi kesalahan pada server.");
    }
    return data;
}

// Menerjemahkan format JSON Laravel -> format kartu produk frontend
export function mapProductFromApi(item) {
    const specs = item.specifications || {};
    const capacityMatch = item.name?.replace(/\./g, "").match(/(\d+)\s*wp/i);

    return {
        id: item.id,
        category_id: item.category_id,
        category_name: item.category || "PLTS Off-Grid Hybrid",
        name: item.name,
        capacity_wp: capacityMatch ? Number(capacityMatch[1]) : 0,
        system_type: item.category?.includes("Off-Grid") ? "Off-Grid" : "Hybrid",
        price: Number(item.price || 0),
        stock: Number(item.stock || 0),
        badge: item.category || "Paket PLTS",
        summary: item.description || "",
        specs: {
            panels: specs.panel ? `${specs.jumlah_panel || 1}x ${specs.panel}` : "-",
            inverter: specs.inverter ? `${specs.jumlah_inverter || 1}x ${specs.inverter}` : "-",
            battery: specs.baterai ? `${specs.jumlah_baterai || 1}x ${specs.baterai}` : "-",
            daily_est: item.energy_per_day ? `± ${item.energy_per_day} kWh / hari` : "-",
        },
    };
}

export function mapCartItemFromApi(item) {
    const rawProduct = item.product || {};
    const mappedProduct = mapProductFromApi({
        ...rawProduct,
        id: rawProduct.product_id ?? rawProduct.id,
        category: rawProduct.category?.category ?? rawProduct.category,
    });

    return {
        cart_item_id: item.cart_item_id,
        product: mappedProduct,
        qty: Number(item.quantity || 1),
    };
}

export function mapOrderFromApi(order) {
    return {
        id: order.order_number || order.order_id,
        order_id: order.order_id,
        customer_name: order.customer_name,
        phone: order.phone,
        address: [order.address, order.city, order.province, order.postal_code]
            .filter(Boolean)
            .join(", "),
        notes: order.notes || "",
        status: order.status,
        payment_status: order.payment_status,
        total_price: Number(order.total || 0),
        items: (order.items || []).map((item) => {
            const capMatch = item.product_name?.replace(/\./g, "").match(/(\d+)\s*wp/i);
            return {
                product_id: item.product_id,
                name: item.product_name,
                capacity_wp: capMatch ? Number(capMatch[1]) : 0,
                qty: Number(item.quantity || 1),
                price: Number(item.price || 0),
            };
        }),
        created_at: order.created_at
            ? new Date(order.created_at).toLocaleDateString("id-ID")
            : "",
    };
}