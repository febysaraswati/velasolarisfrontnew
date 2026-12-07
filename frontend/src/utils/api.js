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
        const firstValidationError = data.errors
            ? Object.values(data.errors).flat()[0]
            : null;
        throw new Error(
            firstValidationError ||
                data.message ||
                "Terjadi kesalahan pada server."
        );
    }
    return data;
}

export const ORDER_STATUS_LABELS = {
    pending: "Menunggu Konfirmasi Teknis",
    processing: "Survei Lokasi",
    shipped: "Proses Instalasi",
    completed: "Selesai",
    cancelled: "Dibatalkan",
};

export const PAYMENT_STATUS_LABELS = {
    unpaid: "Belum Dibayar",
    paid: "Sudah Dibayar",
    failed: "Gagal",
};

export const CONSULTATION_STATUS_LABELS = {
    pending: "Baru",
    contacted: "Sudah Dihubungi",
    quoted: "Penawaran Dikirim",
    accepted: "Disetujui",
    rejected: "Ditolak",
    completed: "Selesai",
};

export function mapCategoryFromApi(item) {
    return {
        id: item.id ?? item.category_id,
        name: item.category ?? item.name ?? "",
        description: item.description || "",
    };
}

// Menerjemahkan format JSON Laravel -> format kartu produk frontend
export function mapProductFromApi(item) {
    const specs = item.specifications || {};
    const capacityMatch = item.name?.replace(/\./g, "").match(/(\d+)\s*wp/i);

    const formatSpecPart = (label, count) => {
        if (!label) return "-";
        return count ? `${count}x ${label}` : label;
    };

    return {
        id: item.id ?? item.product_id,
        category_id: item.category_id,
        category_name: item.category || "PLTS Off-Grid Hybrid",
        name: item.name,
        slug: item.slug || "",
        capacity_wp: capacityMatch ? Number(capacityMatch[1]) : 0,
        system_type: item.category?.includes("Off-Grid") ? "Off-Grid" : "Hybrid",
        price: Number(item.price || 0),
        stock: Number(item.stock || 0),
        img: item.img || null,
        img_url: item.img_url || null,
        updated_at: item.updated_at || null,
        badge: item.category || "Paket PLTS",
        summary: item.description || "",
        energy_per_day: item.energy_per_day ?? null,
        estimated_savings_month: item.estimated_savings_month ?? null,
        specifications: specs,
        specs: {
            panels: formatSpecPart(specs.panel, specs.jumlah_panel),
            inverter: formatSpecPart(specs.inverter, specs.jumlah_inverter),
            battery: formatSpecPart(specs.baterai, specs.jumlah_baterai),
            daily_est: item.energy_per_day
                ? `± ${item.energy_per_day} kWh / hari`
                : specs.daily_est || "-",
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
        user_id: order.user_id ?? null,
        customer_name: order.customer_name,
        phone: order.phone,
        address: [order.address, order.city, order.province, order.postal_code]
            .filter(Boolean)
            .join(", "),
        notes: order.notes || "",
        raw_status: order.status,
        status: ORDER_STATUS_LABELS[order.status] || order.status,
        raw_payment_status: order.payment_status,
        payment_status:
            PAYMENT_STATUS_LABELS[order.payment_status] || order.payment_status,
        payment_method: order.payment_method || "transfer_manual",
        subtotal: Number(order.subtotal ?? order.total ?? 0),
        shipping_cost: Number(order.shipping_cost ?? 0),
        total_price: Number(order.total || 0),
        items: (order.items || []).map((item) => {
            const capMatch = item.product_name
                ?.replace(/\./g, "")
                .match(/(\d+)\s*wp/i);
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

export function mapReviewFromApi(rev) {
    return {
        id: rev.review_id ?? rev.id,
        product_id: Number(rev.product_id),
        product_name: rev.product?.name || "",
        user_id: rev.user_id,
        author: rev.user?.name || rev.author || "Pelanggan",
        rating: Number(rev.rating || 0),
        comment: rev.review ?? rev.comment ?? "",
        created_at: rev.created_at
            ? new Date(rev.created_at).toISOString().slice(0, 10)
            : "",
    };
}

export function mapConsultationFromApi(c) {
    return {
        id: c.consultation_id ?? c.id,
        user_id: c.user_id,
        product_id: c.product_id,
        product_name: c.product_name || "",
        name: c.customer_name || c.name || "",
        email: c.email || "",
        phone: c.phone || "",
        contact: [c.phone, c.email].filter(Boolean).join(" / "),
        address: c.address || "",
        city: c.city || "",
        province: c.province || "",
        system_type: c.system_type || "",
        monthly_bill: c.monthly_electricity_bill ?? c.monthly_bill ?? "",
        message: c.message || "",
        raw_status: c.status || "pending",
        status: CONSULTATION_STATUS_LABELS[c.status] || c.status || "Baru",
        estimated_price: c.estimated_price ?? null,
        admin_notes: c.admin_notes || "",
        created_at: c.created_at
            ? new Date(c.created_at).toLocaleDateString("id-ID")
            : "",
    };
}