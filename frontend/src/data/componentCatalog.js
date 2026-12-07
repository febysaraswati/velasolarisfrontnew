import solarPanelImg from "../assets/components/solar-panel.png";
import growattInverterImg from "../assets/components/growatt-inverter.png";
import batteryStorageImg from "../assets/components/battery-storage.png";

export const PANEL_UNIT_PRICE = 3500000;
export const PANEL_WP = 650;
// Rasio rata-rata produksi harian dari katalog (2.600 Wp -> ~11.2 kWh/hari)
export const DAILY_KWH_PER_KWP = 4.31;
// Estimasi penghematan listrik PLN (± Rp 1.445 / kWh)
export const SAVINGS_PER_KWH = 1445;

export const INVERTER_TIERS = {
  "6300": {
    key: "6300",
    name: "Inverter Growatt 6300 VA",
    shortLabel: "6300 VA",
    spec: "High Frequency 6300 VA • Hybrid MPPT",
    price: 18500000,
    maxSolarWpPerUnit: 6000,
  },
  "8300": {
    key: "8300",
    name: "Inverter Growatt 8300 VA",
    shortLabel: "8300 VA",
    spec: "High Frequency 8300 VA • Heavy-Duty Hybrid",
    price: 26500000,
    maxSolarWpPerUnit: 9000,
  },
};

export const BATTERY_TIERS = {
  "100ah": {
    key: "100ah",
    name: "Battery Storage 51.2V 100Ah",
    shortLabel: "100Ah (5.12 kWh)",
    spec: "LiFePO4 Smart BMS 51.2V 100Ah (5.12 kWh)",
    price: 24500000,
    kwh: 5.12,
  },
  "200ah": {
    key: "200ah",
    name: "Battery Storage 51.2V 200Ah",
    shortLabel: "200Ah (10.24 kWh)",
    spec: "LiFePO4 Smart BMS 51.2V 200Ah (10.24 kWh)",
    price: 35000000,
    kwh: 10.24,
  },
  "280ah": {
    key: "280ah",
    name: "Battery Storage 51.2V 280Ah",
    shortLabel: "280Ah (14.34 kWh)",
    spec: "LiFePO4 Smart BMS 51.2V 280Ah (14.34 kWh)",
    price: 42000000,
    kwh: 14.34,
  },
};

export const COMPONENT_IMAGES = {
  solar_panel: solarPanelImg,
  inverter: growattInverterImg,
  battery: batteryStorageImg,
};

export const DEFAULT_CUSTOM_COMPONENTS = {
  solar_panel: 4,
  inverter: 1,
  battery: 1,
  inverter_tier: "6300",
  battery_tier: "100ah",
  purchase_type: "package", // "package" | "component"
};

export function resolvePackageSpecMeta(product) {
  const specs = product?.specifications || {};
  const inverterText = String(
    specs.inverter || product?.specs?.inverter || ""
  ).toLowerCase();
  const batteryText = String(
    specs.baterai || product?.specs?.battery || ""
  ).toLowerCase();

  const inverterKey =
    inverterText.includes("8300") ||
    inverterText.includes("8 kw") ||
    inverterText.includes("10 kw")
      ? "8300"
      : "6300";

  let batteryKey = "100ah";
  if (batteryText.includes("280ah") || batteryText.includes("300ah")) {
    batteryKey = "280ah";
  } else if (batteryText.includes("200ah")) {
    batteryKey = "200ah";
  }

  const baseCounts = {
    solar_panel:
      Number(specs.jumlah_panel) ||
      Math.max(1, Math.round((product?.capacity_wp || 2600) / PANEL_WP)),
    inverter: Number(specs.jumlah_inverter) || 1,
    battery: Number(specs.jumlah_baterai) || 1,
    inverter_tier: inverterKey,
    battery_tier: batteryKey,
    purchase_type: "package",
  };

  return {
    baseCounts,
    baseInverterTier: INVERTER_TIERS[inverterKey],
    baseBatteryTier: BATTERY_TIERS[batteryKey],
    panelLabel: specs.panel ? `${specs.panel} • 650 Wp` : "Monocrystalline Tier 1 650W",
  };
}

export function calculatePackageBuild(baseProduct, selection = {}) {
  const meta = resolvePackageSpecMeta(baseProduct);

  const requestedType =
    selection?.purchase_type === "component" ? "component" : "package";

  const inverterTierKey = INVERTER_TIERS[selection?.inverter_tier]
    ? selection.inverter_tier
    : meta.baseCounts.inverter_tier;
  const batteryTierKey = BATTERY_TIERS[selection?.battery_tier]
    ? selection.battery_tier
    : meta.baseCounts.battery_tier;

  const chosenInverterTier = INVERTER_TIERS[inverterTierKey];
  const chosenBatteryTier = BATTERY_TIERS[batteryTierKey];

  const counts = {
    solar_panel: Math.max(
      0,
      Number(selection?.solar_panel ?? meta.baseCounts.solar_panel)
    ),
    inverter: Math.max(
      0,
      Number(selection?.inverter ?? meta.baseCounts.inverter)
    ),
    battery: Math.max(
      0,
      Number(selection?.battery ?? meta.baseCounts.battery)
    ),
    inverter_tier: inverterTierKey,
    battery_tier: batteryTierKey,
  };

  // Jika panel atau inverter 0 (atau tidak ada baseProduct), otomatis masuk mode komponen satuan
  const effectiveType =
    !baseProduct ||
    requestedType === "component" ||
    counts.solar_panel === 0 ||
    counts.inverter === 0
      ? "component"
      : "package";

  const componentDefs = [
    {
      key: "solar_panel",
      name: "Monocrystalline Solar Panel",
      subtitle: meta.panelLabel,
      unitLabel: "panel",
      price: PANEL_UNIT_PRICE,
      basePriceUnit: PANEL_UNIT_PRICE,
      min: 0,
      max: 30,
      image: COMPONENT_IMAGES.solar_panel,
    },
    {
      key: "inverter",
      name: "Inverter Growatt",
      subtitle: chosenInverterTier.spec,
      unitLabel: "unit",
      price: chosenInverterTier.price,
      basePriceUnit: meta.baseInverterTier.price,
      tierKey: inverterTierKey,
      tiers: Object.values(INVERTER_TIERS),
      tierField: "inverter_tier",
      min: 0,
      max: 10,
      image: COMPONENT_IMAGES.inverter,
    },
    {
      key: "battery",
      name: "Battery Storage",
      subtitle: chosenBatteryTier.spec,
      unitLabel: "unit",
      price: chosenBatteryTier.price,
      basePriceUnit: meta.baseBatteryTier.price,
      tierKey: batteryTierKey,
      tiers: Object.values(BATTERY_TIERS),
      tierField: "battery_tier",
      min: 0,
      max: 20,
      image: COMPONENT_IMAGES.battery,
    },
  ];

  const breakdown = componentDefs.map((comp) => {
    const qty = counts[comp.key];
    const baseQty = meta.baseCounts[comp.key];
    const subtotal = qty * comp.price;
    const baseSubtotal = baseQty * comp.basePriceUnit;
    const deltaQty = qty - baseQty;
    const deltaPrice = subtotal - baseSubtotal;

    return {
      ...comp,
      qty,
      baseQty,
      subtotal,
      deltaQty,
      deltaPrice,
    };
  });

  const hardwareTotal = breakdown.reduce((sum, item) => sum + item.subtotal, 0);
  const adjustmentTotal = breakdown.reduce((sum, item) => sum + item.deltaPrice, 0);
  const basePrice = Number(baseProduct?.price || 0);

  const totalPrice =
    effectiveType === "package"
      ? Math.max(0, basePrice + adjustmentTotal)
      : hardwareTotal;

  const isCustomized =
    effectiveType === "component" ||
    counts.solar_panel !== meta.baseCounts.solar_panel ||
    counts.inverter !== meta.baseCounts.inverter ||
    counts.battery !== meta.baseCounts.battery ||
    inverterTierKey !== meta.baseCounts.inverter_tier ||
    batteryTierKey !== meta.baseCounts.battery_tier;

  const totalWp = counts.solar_panel * PANEL_WP;
  const totalKwh = Number((counts.battery * chosenBatteryTier.kwh).toFixed(2));
  const totalItems = counts.solar_panel + counts.inverter + counts.battery;
  const maxInverterWp = counts.inverter * chosenInverterTier.maxSolarWpPerUnit;

  const estimatedDailyKwh =
    !isCustomized && baseProduct?.energy_per_day
      ? Number(baseProduct.energy_per_day)
      : Number(((totalWp / 1000) * DAILY_KWH_PER_KWP).toFixed(1));

  const estimatedMonthlySavings =
    !isCustomized && baseProduct?.estimated_savings_month
      ? Number(baseProduct.estimated_savings_month)
      : Math.round(estimatedDailyKwh * 30 * SAVINGS_PER_KWH);

  // Analisis kecocokan komponen secara mendalam
  const insights = [];
  if (totalItems === 0) {
    insights.push({
      tone: "warning",
      text: "Pilih minimal 1 komponen untuk melanjutkan pembelian.",
    });
  } else if (effectiveType === "component") {
    const activeNames = breakdown
      .filter((item) => item.qty > 0)
      .map((item) => `${item.qty}× ${item.name}`);
    insights.push({
      tone: "info",
      text: `Mode Komponen Satuan (${activeNames.join(", ")}) — harga murni per unit tanpa paket instalasi penuh.`,
    });
  } else {
    if (totalWp > maxInverterWp) {
      insights.push({
        tone: "warning",
        text: `Total panel ${totalWp.toLocaleString("id-ID")} Wp melebihi kapasitas ideal ${counts.inverter}× Inverter ${chosenInverterTier.shortLabel} (${maxInverterWp.toLocaleString("id-ID")} Wp). Pertimbangkan upgrade ke 8300 VA atau tambah unit inverter.`,
      });
    }
    if (counts.battery === 0) {
      insights.push({
        tone: "info",
        text: "Konfigurasi tanpa baterai (Grid-Tie) — daya surya langsung menyuplai beban siang hari.",
      });
    }
  }

  return {
    purchaseType: effectiveType,
    requestedType,
    counts: {
      ...counts,
      purchase_type: effectiveType,
    },
    baseCounts: meta.baseCounts,
    breakdown,
    basePrice,
    hardwareTotal,
    adjustmentTotal,
    totalPrice,
    isCustomized,
    totalWp,
    totalKwh,
    totalItems,
    estimatedDailyKwh,
    estimatedMonthlySavings,
    chosenInverterTier,
    chosenBatteryTier,
    insights,
  };
}
