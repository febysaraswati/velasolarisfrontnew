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

export const COMPONENT_CATEGORIES = [
  "Semua",
  "Komponen Utama",
  "Proteksi Listrik",
  "Pendukung & Kabel",
  "Mounting Atap",
  "Monitoring Data",
];

export const COMPONENT_PRODUCTS = [
  {
    slug: "modul-panel-surya",
    name: "Modul Panel Surya (Solar PV Module)",
    shortName: "Modul Panel Surya",
    category: "Komponen Utama",
    subCategory: "Pembangkit",
    unitLabel: "panel",
    stock: 48,
    image: solarPanelImg,
    summary:
      "Mengonversi energi foton cahaya matahari menjadi listrik arus searah (DC) melalui sel fotovoltaik silikon efisiensi tinggi.",
    description:
      "Modul Panel Surya berteknologi Monocrystalline PERC / N-Type Half-Cut yang dirancang khusus untuk menghasilkan daya optimal di iklim tropis Indonesia. Dilengkapi frame aluminium anodized anti korosi serta junction box tahan cuaca IP68 untuk pemasangan jangka panjang.",
    highlights: [
      "Efisiensi sel tinggi Monocrystalline PERC / N-Type Half-Cut",
      "Frame Anodized Aluminum tahan karat & beban angin",
      "Proteksi IP68 Junction Box tahan hujan & debu",
    ],
    specs: [
      { label: "Tipe Sel", value: "Monocrystalline PERC / N-Type Half-Cut" },
      { label: "Daya Output", value: "Varian 100Wp – 650Wp" },
      { label: "Tegangan Kerja (Vmp)", value: "18V – 42V DC" },
      { label: "Proteksi & Frame", value: "IP68 Junction Box, Anodized Aluminum" },
      { label: "Dimensi & Berat", value: "± 1722×1134×30 mm (21 kg)" },
      { label: "Satuan Jual", value: "Per Panel" },
    ],
    defaultVariantKey: "650wp",
    variants: [
      { key: "100wp", label: "100Wp (18V DC)", price: 650000 },
      { key: "300wp", label: "300Wp (32V DC)", price: 1650000 },
      { key: "450wp", label: "450Wp (38V DC)", price: 2450000 },
      { key: "650wp", label: "650Wp Tier 1 (42V DC)", price: 3500000 },
    ],
  },
  {
    slug: "solar-inverter",
    name: "Solar Inverter (On-Grid / Off-Grid / Hybrid)",
    shortName: "Solar Inverter Growatt",
    category: "Komponen Utama",
    subCategory: "Konversi Daya",
    unitLabel: "unit",
    stock: 16,
    image: growattInverterImg,
    summary:
      "Mengubah listrik DC dari panel surya atau baterai menjadi listrik AC 220V/380V 50Hz untuk peralatan rumah tangga maupun industri.",
    description:
      "Solar Inverter gelombang Pure Sine Wave (THD < 3%) memastikan seluruh peralatan elektronik sensitif seperti AC inverter, kulkas, komputer, dan pompa air beroperasi mulus tanpa gangguan. Mendukung sistem On-Grid, Off-Grid, maupun Hybrid dengan efisiensi hingga 98.6%.",
    highlights: [
      "Output Pure Sine Wave aman untuk perangkat elektronik sensitif",
      "Efisiensi konversi tinggi hingga 97.6% – 98.6%",
      "Opsi instalasi indoor IP20 hingga outdoor IP65",
    ],
    specs: [
      { label: "Tipe Sistem", value: "On-Grid, Off-Grid, Hybrid" },
      { label: "Kapasitas Daya", value: "1 kW – 50 kW (1 Phase / 3 Phase)" },
      { label: "Gelombang Output", value: "Pure Sine Wave (THD < 3%)" },
      { label: "Efisiensi Maksimal", value: "97.6% – 98.6%" },
      { label: "Rating Proteksi", value: "IP65 (Outdoor) / IP20 (Indoor)" },
      { label: "Satuan Jual", value: "Per Unit" },
    ],
    defaultVariantKey: "6300va",
    variants: [
      { key: "3000va", label: "Hybrid 3000 VA (1 Phase)", price: 9500000 },
      { key: "6300va", label: "Growatt 6300 VA (1 Phase)", price: 18500000 },
      { key: "8300va", label: "Growatt 8300 VA (1 Phase)", price: 26500000 },
      { key: "10kw-3p", label: "Hybrid 10 kW (3 Phase)", price: 34000000 },
    ],
  },
  {
    slug: "solar-charge-controller",
    name: "Solar Charge Controller (MPPT / PWM)",
    shortName: "Solar Charge Controller",
    category: "Komponen Utama",
    subCategory: "Regulasi Daya",
    unitLabel: "unit",
    stock: 28,
    image: null,
    summary:
      "Mengatur arus dan tegangan pengisian dari panel surya menuju bank baterai agar bebas overcharge dan memaksimalkan titik daya.",
    description:
      "Pengendali pengisian daya surya dengan teknologi MPPT berefisiensi hingga 99% maupun opsi ekonomis PWM. Dilengkapi deteksi tegangan sistem otomatis 12V/24V/48V DC, layar LCD pemantau, serta dukungan port komunikasi RS485 dan Bluetooth.",
    highlights: [
      "Teknologi MPPT dengan efisiensi pelacakan daya hingga 99%",
      "Deteksi otomatis tegangan bank baterai 12V / 24V / 48V DC",
      "Layar LCD real-time dengan port komunikasi RS485 / Bluetooth",
    ],
    specs: [
      { label: "Teknologi", value: "MPPT (Efisiensi 99%) / PWM" },
      { label: "Arus Pengisian", value: "Varian 20A, 40A, 60A, 80A, 100A" },
      { label: "Tegangan Sistem", value: "Auto 12V / 24V / 48V DC" },
      { label: "Max PV Input Voc", value: "100V – 150V DC" },
      { label: "Komunikasi", value: "LCD Display, Port RS485 / Bluetooth" },
      { label: "Satuan Jual", value: "Per Unit" },
    ],
    defaultVariantKey: "mppt-60a",
    variants: [
      { key: "pwm-20a", label: "PWM 20A (12V/24V)", price: 450000 },
      { key: "mppt-40a", label: "MPPT 40A (12V/24V)", price: 1650000 },
      { key: "mppt-60a", label: "MPPT 60A (12V/24V/48V)", price: 2450000 },
      { key: "mppt-100a", label: "MPPT 100A (48V Heavy)", price: 3950000 },
    ],
  },
  {
    slug: "baterai-penyimpanan",
    name: "Baterai Penyimpanan (LiFePO4 / VRLA Deep Cycle)",
    shortName: "Baterai Penyimpanan LiFePO4",
    category: "Komponen Utama",
    subCategory: "Penyimpanan Energi",
    unitLabel: "unit",
    stock: 22,
    image: batteryStorageImg,
    summary:
      "Menyimpan cadangan energi listrik DC siang hari untuk memasok beban listrik pada malam hari maupun saat cuaca mendung.",
    description:
      "Bank baterai penyimpan energi berteknologi Lithium LiFePO4 dengan Built-in Smart BMS serta opsi VRLA Deep Cycle. Memiliki umur siklus panjang antara 4.000 hingga 6.000 kali siklus pada 80% Depth of Discharge (DoD).",
    highlights: [
      "Umur pakai panjang 4.000 – 6.000 cycles (80% DoD)",
      "Built-in Smart BMS melindungi dari over-voltage & suhu berlebih",
      "Pilihan kapasitas fleksibel 1.2 kWh hingga 14.34 kWh",
    ],
    specs: [
      { label: "Jenis Kimia", value: "Lithium LiFePO4 / VRLA Gel / AGM" },
      { label: "Tegangan & Kapasitas", value: "12V/24V/48V • 100Ah – 280Ah" },
      { label: "Kapasitas Energi", value: "1.2 kWh – 14.34 kWh" },
      { label: "Cycle Life", value: "4.000 – 6.000 Cycles (80% DoD)" },
      { label: "Fitur Keamanan", value: "Built-in Smart BMS (untuk Lithium)" },
      { label: "Satuan Jual", value: "Per Unit" },
    ],
    defaultVariantKey: "lfp-100ah",
    variants: [
      { key: "vrla-100ah", label: "VRLA 12V 100Ah (1.2 kWh)", price: 2650000 },
      { key: "lfp-100ah", label: "LiFePO4 51.2V 100Ah (5.12 kWh)", price: 24500000 },
      { key: "lfp-200ah", label: "LiFePO4 51.2V 200Ah (10.24 kWh)", price: 35000000 },
      { key: "lfp-280ah", label: "LiFePO4 51.2V 280Ah (14.34 kWh)", price: 42000000 },
    ],
  },
  {
    slug: "mcb-dc",
    name: "MCB DC (Miniature Circuit Breaker DC)",
    shortName: "MCB DC Circuit Breaker",
    category: "Proteksi Listrik",
    subCategory: "Pemutus Sirkuit DC",
    unitLabel: "pcs",
    stock: 120,
    image: null,
    summary:
      "Memutus rangkaian listrik DC otomatis saat terjadi beban berlebih atau hubungan arus pendek pada jalur panel surya maupun baterai.",
    description:
      "Pemutus sirkuit khusus arus searah (DC) bersertifikasi IEC 60947-2 dengan kapasitas pemutusan hingga 10 kA. Dirancang khusus agar aman memadamkan busur api arus DC pada rel pemasangan standar 35mm DIN Rail.",
    highlights: [
      "Khusus memutus arus DC 500V hingga 1000V secara aman",
      "Breaking capacity tinggi 6 kA – 10 kA sesuai standar IEC 60947-2",
      "Pemasangan mudah pada panel box 35mm DIN Rail",
    ],
    specs: [
      { label: "Jumlah Kutub (Pole)", value: "2P (500V DC) / 4P (1000V DC)" },
      { label: "Rating Arus", value: "10A, 16A, 20A, 32A, 63A, 125A" },
      { label: "Breaking Capacity", value: "6 kA – 10 kA" },
      { label: "Pemasangan", value: "Standard 35mm DIN Rail" },
      { label: "Sertifikasi", value: "IEC 60947-2" },
      { label: "Satuan Jual", value: "Per Pcs" },
    ],
    defaultVariantKey: "2p-32a",
    variants: [
      { key: "2p-16a", label: "2P 16A (500V DC)", price: 135000 },
      { key: "2p-32a", label: "2P 32A (500V DC)", price: 155000 },
      { key: "2p-63a", label: "2P 63A (500V DC)", price: 185000 },
      { key: "4p-125a", label: "4P 125A (1000V DC)", price: 360000 },
    ],
  },
  {
    slug: "spd-dc-ac",
    name: "SPD (Surge Protection Device) DC & AC",
    shortName: "SPD DC & AC Anti Petir",
    category: "Proteksi Listrik",
    subCategory: "Penangkal Lonjakan Petir",
    unitLabel: "unit",
    stock: 64,
    image: null,
    summary:
      "Menyalurkan lonjakan tegangan tinggi transien akibat surja petir induksi ke sistem pembumian agar inverter tetap aman.",
    description:
      "Perangkat pelindung lonjakan tegangan (Arrester / SPD) tipe modular dengan jendela indikator status hijau/merah. Melindungi sisi input DC array panel surya maupun sisi keluaran AC dengan kapasitas pelepasan puncak hingga 40 kA.",
    highlights: [
      "Meredam lonjakan petir induksi hingga In 20 kA / Imax 40 kA",
      "Indikator visual status modul (hijau normal / merah perlu ganti)",
      "Tersedia tipe DC PV (600V/1000V) dan tipe AC Output (275V)",
    ],
    specs: [
      { label: "Tipe Aplikasi", value: "DC (PV) & AC (Output)" },
      { label: "Tegangan Maksimal (Uc)", value: "600V / 1000V DC; 275V AC" },
      { label: "Arus Pelepasan (In / Imax)", value: "20 kA / 40 kA (8/20μs)" },
      { label: "Tingkat Proteksi (Up)", value: "≤ 2.8 kV – 3.6 kV" },
      { label: "Fitur", value: "Indikator status hijau/merah, modular" },
      { label: "Satuan Jual", value: "Per Unit" },
    ],
    defaultVariantKey: "dc-1000v",
    variants: [
      { key: "ac-275v", label: "SPD AC 275V (2P)", price: 265000 },
      { key: "dc-600v", label: "SPD DC 600V (2P)", price: 295000 },
      { key: "dc-1000v", label: "SPD DC 1000V (3P)", price: 385000 },
    ],
  },
  {
    slug: "dc-fuse-holder",
    name: "DC Fuse & Fuse Holder (Sekring PV)",
    shortName: "DC Fuse & Holder gPV",
    category: "Proteksi Listrik",
    subCategory: "Proteksi Arus Balik",
    unitLabel: "set",
    stock: 150,
    image: null,
    summary:
      "Melindungi string panel surya dari arus balik antar rangkaian paralel dengan meleburkan elemen sekring saat arus melampaui batas.",
    description:
      "Sekring standar PV (gPV 10×38 mm) bertegangan kerja hingga 1500V DC beserta rumah sekring DIN Rail lengkap dengan lampu indikator LED putus. Menjaga modul panel surya tetap aman saat terjadi gangguan arus balik.",
    highlights: [
      "Ukuran tabung gPV 10×38 mm khusus aplikasi PV DC 1000V–1500V",
      "Rumah holder DIN Rail lengkap indikator LED status sekring",
      "Pilihan beli satuan cartridge atau set lengkap dengan holder",
    ],
    specs: [
      { label: "Ukuran Tabung", value: "10×38 mm (gPV Standard)" },
      { label: "Rating Arus", value: "10A, 15A, 20A, 25A, 30A" },
      { label: "Tegangan Kerja", value: "1000V DC – 1500V DC" },
      { label: "Kelengkapan", value: "Rumah sekring DIN Rail + LED" },
      { label: "Satuan Jual", value: "Set (Holder + Cartridge) / Pcs" },
    ],
    defaultVariantKey: "15a-set",
    variants: [
      { key: "15a-pcs", label: "Cartridge 15A 1000V (Pcs)", price: 35000 },
      { key: "15a-set", label: "Set Holder + Fuse 15A", price: 85000 },
      { key: "30a-set", label: "Set Holder + Fuse 30A", price: 115000 },
    ],
  },
  {
    slug: "dc-isolator-switch",
    name: "DC Isolator Switch (Saklar Pemutus Beban)",
    shortName: "DC Isolator Switch IP66",
    category: "Proteksi Listrik",
    subCategory: "Saklar Darurat & Perawatan",
    unitLabel: "unit",
    stock: 36,
    image: null,
    summary:
      "Saklar putar mekanis tahan busur api untuk memutus aliran listrik DC dari atap panel ke inverter secara manual saat perawatan.",
    description:
      "Saklar pemutus beban DC berstandar IP66 waterproof dan tahan UV untuk pemasangan luar ruangan. Dilengkapi mekanisme padlockable (dapat digembok pada posisi OFF) demi keamanan teknisi saat melakukan inspeksi atau servis.",
    highlights: [
      "Box enclosure IP66 tahan air hujan & sinar UV matahari langsung",
      "Fitur Padlockable dapat digembok OFF untuk keamanan perawatan",
      "Opsi gland kabel M20/M25 atau tipe Pre-wired MC4 siap colok",
    ],
    specs: [
      { label: "Konfigurasi Kutub", value: "2 Pole / 4 Pole" },
      { label: "Tegangan & Arus", value: "1000V – 1200V DC • 32A / 63A" },
      { label: "Enclosure Box", value: "IP66 Waterproof & UV Resistant" },
      { label: "Fitur Keamanan", value: "Padlockable (dapat digembok OFF)" },
      { label: "Gland Kabel", value: "M20 / M25 atau Pre-wired MC4" },
      { label: "Satuan Jual", value: "Per Unit" },
    ],
    defaultVariantKey: "4p-32a",
    variants: [
      { key: "2p-32a", label: "2 Pole 32A (1000V DC)", price: 385000 },
      { key: "4p-32a", label: "4 Pole 32A (1200V DC)", price: 465000 },
      { key: "4p-63a", label: "4 Pole 63A (Pre-wired MC4)", price: 640000 },
    ],
  },
  {
    slug: "rccb-rcbo-grounding",
    name: "RCCB / RCBO AC & Sistem Grounding",
    shortName: "RCCB / RCBO AC Grounding",
    category: "Proteksi Listrik",
    subCategory: "Proteksi Arus Bocor",
    unitLabel: "set",
    stock: 42,
    image: null,
    summary:
      "Mendeteksi kebocoran arus listrik pada sisi keluaran AC inverter guna mencegah sengatan listrik pada manusia serta risiko kebakaran.",
    description:
      "Proteksi kebocoran arus AC sensitivitas 30 mA tipe A maupun tipe B khusus inverter PLTS, tersedia hingga paket lengkap bersama busbar tembaga dan batang grounding (Copper Rod) untuk instalasi pembumian standar keselamatan.",
    highlights: [
      "Sensitivitas tinggi 30 mA untuk perlindungan keselamatan manusia",
      "Tipe A / Tipe B dirancang akurat membaca arus bocor keluaran inverter",
      "Tersedia opsi paket lengkap dengan busbar tembaga & Copper Rod",
    ],
    specs: [
      { label: "Sensitivitas Arus Bocor", value: "30 mA (Proteksi Manusia)" },
      { label: "Tipe Deteksi", value: "Type A / Type B (Khusus Inverter)" },
      { label: "Kapasitas Arus", value: "16A, 25A, 32A, 40A, 63A (2P/4P)" },
      { label: "Aksesori Grounding", value: "Busbar tembaga & Copper Rod" },
      { label: "Satuan Jual", value: "Unit / Set Grounding" },
    ],
    defaultVariantKey: "type-b-63a",
    variants: [
      { key: "type-a-32a", label: "RCCB Type A 2P 32A", price: 320000 },
      { key: "type-b-63a", label: "RCCB Type B 4P 63A", price: 780000 },
      { key: "set-grounding", label: "Set RCBO 40A + Grounding", price: 950000 },
    ],
  },
  {
    slug: "kabel-surya-dc",
    name: "Kabel Surya DC (PV1-F / H1Z2Z2-K)",
    shortName: "Kabel Surya DC PV1-F",
    category: "Pendukung & Kabel",
    subCategory: "Pengkabelan DC",
    unitLabel: "meter",
    stock: 500,
    image: null,
    summary:
      "Kabel instalasi luar ruang berinti tembaga lapis timah dengan isolasi ganda XLPO tahan paparan UV dan suhu ekstrem hingga 25 tahun.",
    description:
      "Kabel PV1-F / H1Z2Z2-K standar instalasi panel surya dengan konduktor Tinned Copper anti oksidasi dan jaket isolasi Double XLPO 1000V/1500V DC. Menjaga rugi-rugi tegangan tetap minimal pada jalur atap ke inverter.",
    highlights: [
      "Konduktor Tinned Copper lapis timah anti korosi",
      "Isolasi ganda XLPO tahan sinar UV, hujan, dan panas atap 25 tahun",
      "Tersedia pembelian per meter maupun roll utuh 100 meter",
    ],
    specs: [
      { label: "Ukuran Penampang", value: "4 mm², 6 mm², 10 mm²" },
      { label: "Rating Tegangan", value: "1000V / 1500V DC" },
      { label: "Konduktor & Isolasi", value: "Tinned Copper • Double XLPO" },
      { label: "Varian Warna", value: "Merah (Positif) & Hitam (Negatif)" },
      { label: "Satuan Jual", value: "Per Meter / Roll 100 Meter" },
    ],
    defaultVariantKey: "6mm-meter",
    variants: [
      { key: "4mm-meter", label: "4 mm² (Per Meter)", price: 18000 },
      { key: "6mm-meter", label: "6 mm² (Per Meter)", price: 26000 },
      { key: "10mm-meter", label: "10 mm² (Per Meter)", price: 42000 },
      { key: "6mm-roll", label: "6 mm² (Roll 100 Meter)", price: 2350000 },
    ],
  },
  {
    slug: "konektor-mc4",
    name: "Konektor MC4 (Standard & Branch Y-Type)",
    shortName: "Konektor MC4 Waterproof",
    category: "Pendukung & Kabel",
    subCategory: "Konektor Kedap Air",
    unitLabel: "pasang",
    stock: 300,
    image: null,
    summary:
      "Konektor standar industri PLTS bermekanisme pengunci snap-in untuk sambungan kabel antar panel surya yang cepat dan kedap air.",
    description:
      "Konektor MC4 dengan pin tembaga berlapis perak/timah guna menjamin kontak rendah hambatan pada arus hingga 30A 1500V DC. Rating kedap air IP67/IP68 aman terpasang di luar ruangan tanpa khawatir rembesan air hujan.",
    highlights: [
      "Tingkat proteksi kedap air IP67 / IP68 untuk instalasi outdoor",
      "Mendukung kabel 4mm² – 6mm² hingga 30A / 1500V DC",
      "Tersedia pasangan Male/Female maupun tipe Y-Branch paralel",
    ],
    specs: [
      { label: "Tipe", value: "Male & Female Pair / Y-Branch (2-to-1)" },
      { label: "Arus & Tegangan Max", value: "30A (4mm²/6mm²) • 1500V DC" },
      { label: "Tingkat Proteksi", value: "IP67 / IP68 (Waterproof)" },
      { label: "Material Pin", value: "Tembaga berlapis perak/timah" },
      { label: "Satuan Jual", value: "Pasang (Pair) / Pack isi 10 Pasang" },
    ],
    defaultVariantKey: "pair-1",
    variants: [
      { key: "pair-1", label: "MC4 Standard (1 Pasang)", price: 24000 },
      { key: "pack-10", label: "MC4 Standard (Pack 10 Pasang)", price: 210000 },
      { key: "y-branch", label: "MC4 Y-Branch 2-to-1 (Pair)", price: 95000 },
    ],
  },
  {
    slug: "pv-combiner-box",
    name: "PV Combiner Box (Panel Distribusi DC)",
    shortName: "PV Combiner Box IP65",
    category: "Pendukung & Kabel",
    subCategory: "Panel Gabungan String",
    unitLabel: "unit",
    stock: 18,
    image: null,
    summary:
      "Kotak panel terintegrasi untuk menggabungkan keluaran beberapa string panel surya menjadi satu jalur menuju inverter secara aman.",
    description:
      "PV Combiner Box siap rakit dengan enclosure tahan cuaca IP65 berbahan ABS Polycarbonate maupun besi powder coating. Di dalamnya sudah terpasang lengkap DC Fuse, SPD DC penangkal petir, serta MCB atau DC Isolator Switch.",
    highlights: [
      "Sudah terisi lengkap Fuse DC + SPD DC + MCB/Isolator DC",
      "Box tahan cuaca luar ruang standar IP65 Weatherproof",
      "Pilihan jalur string fleksibel: 2-in-1, 4-in-1, dan 6-in-1",
    ],
    specs: [
      { label: "Konfigurasi Jalur", value: "2-in-1, 4-in-1, 6-in-1 String" },
      { label: "Tegangan Sistem", value: "500V / 1000V DC" },
      { label: "Material Box", value: "ABS Polycarbonate / Besi Powder Coating" },
      { label: "Rating Proteksi", value: "IP65 Weatherproof Outdoor" },
      { label: "Isi Komponen", value: "Fuse DC + SPD DC + MCB/Isolator DC" },
      { label: "Satuan Jual", value: "Per Unit" },
    ],
    defaultVariantKey: "4-in-1",
    variants: [
      { key: "2-in-1", label: "2-in-1 String (500V DC)", price: 1250000 },
      { key: "4-in-1", label: "4-in-1 String (1000V DC)", price: 1950000 },
      { key: "6-in-1", label: "6-in-1 String (1000V Besi)", price: 2850000 },
    ],
  },
  {
    slug: "mounting-rail-aluminium",
    name: "Mounting Rail Aluminium (Rel Dudukan)",
    shortName: "Mounting Rail AL6005-T5",
    category: "Mounting Atap",
    subCategory: "Rangka Utama",
    unitLabel: "batang",
    stock: 90,
    image: null,
    summary:
      "Batang profil rel beralur slot berbahan aluminium alloy anti karat sebagai landasan utama tumpuan modul panel surya di atap.",
    description:
      "Mounting Rail berbahan Anodized Aluminum Alloy AL6005-T5 dengan ketebalan anodizing minimal 10 μm guna menahan korosi jangka panjang. Desain slot alur mempermudah penguncian modul menggunakan T-Nut serta sambungan rail splice.",
    highlights: [
      "Material ringan namun kokoh Anodized Aluminum AL6005-T5",
      "Lapisan anodizing ≥ 10 μm tahan korosi iklim tropis & pesisir",
      "Tersedia varian panjang 2.1m, 2.2m (+ splice), dan 4.2m",
    ],
    specs: [
      { label: "Material", value: "Anodized Aluminum Alloy AL6005-T5" },
      { label: "Panjang Batang", value: "Varian 2.1 m, 2.2 m, 4.2 m" },
      { label: "Ketebalan Anodizing", value: "≥ 10 μm (Anti korosi)" },
      { label: "Aksesori Penyambung", value: "Rail Splice (Sambungan Rel)" },
      { label: "Satuan Jual", value: "Per Batang" },
    ],
    defaultVariantKey: "2-2m",
    variants: [
      { key: "2-1m", label: "Rel 2.1 Meter", price: 195000 },
      { key: "2-2m", label: "Rel 2.2 Meter + Splice", price: 215000 },
      { key: "4-2m", label: "Rel 4.2 Meter Heavy Duty", price: 380000 },
    ],
  },
  {
    slug: "mid-end-clamp",
    name: "Mid Clamp & End Clamp (Penjepit Modul)",
    shortName: "Mid Clamp & End Clamp",
    category: "Mounting Atap",
    subCategory: "Pengunci Panel",
    unitLabel: "set",
    stock: 240,
    image: null,
    summary:
      "Penjepit frame panel surya pada rel mounting aluminium: End Clamp untuk tepi luar dan Mid Clamp untuk celah antar dua panel.",
    description:
      "Klem pengunci modul surya presisi berbahan Aluminum AL6005-T5 yang sudah dilengkapi baut Stainless Steel SUS304 anti karat beserta T-Nut pengunci ke rel. Mendukung ketebalan frame panel standar 30 mm, 35 mm, dan 40 mm.",
    highlights: [
      "Baut pengunci Stainless Steel SUS304 tahan cuaca & tidak mudah macet",
      "Kompatibel untuk panel frame 30 mm, 35 mm, dan 40 mm",
      "Tersedia eceran per pcs maupun paket hemat set 4 pcs",
    ],
    specs: [
      { label: "Ukuran Tebal Frame", value: "30 mm, 35 mm, 40 mm" },
      { label: "Material Klem", value: "Aluminum AL6005-T5" },
      { label: "Material Baut", value: "Stainless Steel SUS304 + T-Nut" },
      { label: "Satuan Jual", value: "Per Pcs / Paket Set 4 Pcs" },
    ],
    defaultVariantKey: "set-4pcs",
    variants: [
      { key: "mid-pcs", label: "Mid Clamp 30–40mm (Per Pcs)", price: 22000 },
      { key: "end-pcs", label: "End Clamp 30–40mm (Per Pcs)", price: 22000 },
      { key: "set-4pcs", label: "Paket Set 4 Pcs Clamp", price: 82000 },
    ],
  },
  {
    slug: "roof-hook-l-foot",
    name: "Roof Hook, L-Foot & Klip Atap Metal",
    shortName: "Roof Hook & L-Foot Atap",
    category: "Mounting Atap",
    subCategory: "Dudukan Atap",
    unitLabel: "set",
    stock: 180,
    image: null,
    summary:
      "Braket penghubung rangka atap bangunan (genteng keramik, spandek, maupun dak) dengan rel mounting lengkap bantalan karet EPDM.",
    description:
      "Dudukan atap kokoh berbahan Stainless Steel SUS304 / AL6005-T5 yang dirancang spesifik mengikuti profil atap rumah maupun bangunan industri. Sudah disertai baut kayu/baja serta EPDM Rubber Pad agar atap tetap kedap dan anti bocor.",
    highlights: [
      "Dilengkapi EPDM Rubber Pad kedap air mencegah rembesan atap",
      "Tersedia model khusus Genteng (Tile Hook), Spandek (L-Foot), & Standing Seam",
      "Material Stainless Steel SUS304 tahan beban angin & karat",
    ],
    specs: [
      { label: "Tipe Atap", value: "Genteng (Tile Hook), Spandek (L-Foot), Standing Seam (Klip)" },
      { label: "Material", value: "Stainless Steel SUS304 / AL6005-T5" },
      { label: "Kelengkapan", value: "Baut kayu/baja + EPDM Rubber Pad" },
      { label: "Satuan Jual", value: "Per Set" },
    ],
    defaultVariantKey: "l-foot",
    variants: [
      { key: "l-foot", label: "L-Foot Atap Spandek + EPDM", price: 45000 },
      { key: "standing-seam", label: "Klip Standing Seam Metal", price: 75000 },
      { key: "tile-hook", label: "Tile Hook Atap Genteng SUS304", price: 85000 },
    ],
  },
  {
    slug: "data-logger-dongle",
    name: "Data Logger Dongle (WiFi / 4G / LAN)",
    shortName: "Data Logger Dongle",
    category: "Monitoring Data",
    subCategory: "Modul Telemetri",
    unitLabel: "unit",
    stock: 32,
    image: null,
    summary:
      "Modul transmisi data yang terhubung ke port inverter untuk memantau produksi kWh dan notifikasi gangguan secara real-time di ponsel.",
    description:
      "Perangkat telemetri ringkas dengan standar proteksi debu & percikan air IP65. Menancap ke antarmuka RS232, RS485, atau USB 4-Pin inverter untuk mengirim catatan produksi surya secara berkala setiap 1 hingga 5 menit ke portal pemantauan cloud.",
    highlights: [
      "Pantau produksi energi & status error langsung dari smartphone",
      "Interval sinkronisasi data real-time setiap 1 – 5 menit",
      "Opsi konektivitas WiFi 2.4GHz, kabel LAN Ethernet, atau 4G Cellular",
    ],
    specs: [
      { label: "Konektivitas", value: "WiFi 2.4GHz, 4G Cellular, Ethernet" },
      { label: "Antarmuka Port", value: "RS232 / RS485 / USB 4-Pin" },
      { label: "Interval Pengiriman", value: "Setiap 1 – 5 Menit" },
      { label: "Rating Proteksi", value: "IP65 (Tahan debu & percikan air)" },
      { label: "Satuan Jual", value: "Per Unit" },
    ],
    defaultVariantKey: "wifi",
    variants: [
      { key: "wifi", label: "Dongle WiFi 2.4GHz", price: 650000 },
      { key: "lan", label: "Dongle LAN Ethernet", price: 820000 },
      { key: "4g", label: "Dongle 4G Cellular", price: 1350000 },
    ],
  },
  {
    slug: "smart-energy-meter",
    name: "Smart Energy Meter & CT Sensor (Zero Export)",
    shortName: "Smart Energy Meter CT",
    category: "Monitoring Data",
    subCategory: "Pengukur Daya Dua Arah",
    unitLabel: "unit",
    stock: 25,
    image: null,
    summary:
      "Mengukur aliran daya dua arah (impor PLN dan ekspor PLTS) dengan akurasi tinggi untuk mengaktifkan fitur Zero Export & grafik beban.",
    description:
      "Meter energi pintar berakurasi Class 1.0 (±1%) dilengkapi Split-Core CT Sensor yang mudah dipasang tanpa memutus kabel utama. Berkomunikasi dengan inverter melalui protokol RS485 Modbus-RTU agar daya ekspor berlebih ke jaringan PLN dapat dikendalikan otomatis.",
    highlights: [
      "Mengaktifkan mode Zero Export otomatis bersama inverter Hybrid/On-Grid",
      "Split-Core CT Sensor praktis dijepit tanpa memotong kabel eksisting",
      "Pengukuran dua arah presisi Class 1.0 via RS485 Modbus-RTU",
    ],
    specs: [
      { label: "Tipe Fasa", value: "1 Phase (230V) / 3 Phase (400V)" },
      { label: "Sensor Arus", value: "Split-Core CT (100A / 200A / 400A)" },
      { label: "Akurasi Pengukuran", value: "Class 1.0 (±1%)" },
      { label: "Protokol Komunikasi", value: "RS485 Modbus-RTU" },
      { label: "Satuan Jual", value: "Per Unit" },
    ],
    defaultVariantKey: "1p-100a",
    variants: [
      { key: "1p-100a", label: "1 Phase (230V) • CT 100A", price: 1450000 },
      { key: "3p-200a", label: "3 Phase (400V) • CT 200A", price: 2350000 },
      { key: "3p-400a", label: "3 Phase (400V) • CT 400A", price: 2950000 },
    ],
  },
];

export function findComponentBySlug(slug) {
  if (!slug) return null;
  return COMPONENT_PRODUCTS.find((item) => item.slug === slug) || null;
}

export function getComponentVariant(component, variantKey) {
  if (!component?.variants?.length) return null;
  return (
    component.variants.find((v) => v.key === variantKey) ||
    component.variants.find((v) => v.key === component.defaultVariantKey) ||
    component.variants[0]
  );
}

