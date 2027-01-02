/**
 * 国家相关文案（费用名、佣金提示、特别说明、文档链接标题、国名）
 *
 * 作用：
 * countryConfig 里只放费率数字和中文底稿；页面显示时按当前语言取翻译。
 * 这样切到泰语 / 越南语时，瀑布里的「电商增长服务费」不会还停在中文。
 *
 * 参数示例：
 * - marketName("TH", "th") → "ไทย"
 * - feeLabel("commerceGrowth", "en") → "Commerce growth fee"
 *
 * 缺某语时：当前语言 → en → zh → 调用方传入的底稿。
 */
import type { Lang } from "./siteMap";

type L7 = Record<Lang, string>;

function pick(row: Partial<L7> | undefined, lang: Lang, fallback = ""): string {
  if (!row) return fallback;
  return row[lang] || row.en || row.zh || fallback;
}

const MARKET_NAME: Record<string, L7> = {
  TH: {
    zh: "泰国",
    en: "Thailand",
    th: "ไทย",
    vi: "Thái Lan",
    fil: "Thailand",
    ms: "Thailand",
    id: "Thailand",
  },
  VN: {
    zh: "越南",
    en: "Vietnam",
    th: "เวียดนาม",
    vi: "Việt Nam",
    fil: "Vietnam",
    ms: "Vietnam",
    id: "Vietnam",
  },
  PH: {
    zh: "菲律宾",
    en: "Philippines",
    th: "ฟิลิปปินส์",
    vi: "Philippines",
    fil: "Pilipinas",
    ms: "Filipina",
    id: "Filipina",
  },
  MY: {
    zh: "马来西亚",
    en: "Malaysia",
    th: "มาเลเซีย",
    vi: "Malaysia",
    fil: "Malaysia",
    ms: "Malaysia",
    id: "Malaysia",
  },
  SG: {
    zh: "新加坡",
    en: "Singapore",
    th: "สิงคโปร์",
    vi: "Singapore",
    fil: "Singapore",
    ms: "Singapura",
    id: "Singapura",
  },
  ID: {
    zh: "印尼",
    en: "Indonesia",
    th: "อินโดนีเซีย",
    vi: "Indonesia",
    fil: "Indonesia",
    ms: "Indonesia",
    id: "Indonesia",
  },
};

const FEE_LABEL: Record<string, L7> = {
  commerceGrowth: {
    zh: "电商增长服务费",
    en: "Commerce growth fee",
    th: "ค่าธรรมเนียมเติบโตอีคอมเมิร์ซ",
    vi: "Phí tăng trưởng thương mại",
    fil: "Commerce growth fee",
    ms: "Yuran pertumbuhan e-dagang",
    id: "Biaya pertumbuhan e-commerce",
  },
  infrastructure: {
    zh: "平台基础设施费",
    en: "Platform infrastructure fee",
    th: "ค่าธรรมเนียมโครงสร้างพื้นฐาน",
    vi: "Phí hạ tầng nền tảng",
    fil: "Platform infrastructure fee",
    ms: "Yuran infrastruktur platform",
    id: "Biaya infrastruktur platform",
  },
  orderProcessing: {
    zh: "订单处理费",
    en: "Order processing fee",
    th: "ค่าธรรมเนียมดำเนินการคำสั่งซื้อ",
    vi: "Phí xử lý đơn",
    fil: "Order processing fee",
    ms: "Yuran pemprosesan pesanan",
    id: "Biaya pemrosesan pesanan",
  },
  shippingService: {
    zh: "运费服务费",
    en: "Shipping service fee",
    th: "ค่าบริการจัดส่ง",
    vi: "Phí dịch vụ vận chuyển",
    fil: "Shipping service fee",
    ms: "Yuran perkhidmatan penghantaran",
    id: "Biaya layanan pengiriman",
  },
  sellerGrowth: {
    zh: "卖家增长费",
    en: "Seller growth fee",
    th: "ค่าธรรมเนียมเติบโตผู้ขาย",
    vi: "Phí tăng trưởng người bán",
    fil: "Seller growth fee",
    ms: "Yuran pertumbuhan penjual",
    id: "Biaya pertumbuhan penjual",
  },
  bxpService: {
    zh: "BXP 服务费",
    en: "BXP service fee",
    th: "ค่าบริการ BXP",
    vi: "Phí dịch vụ BXP",
    fil: "BXP service fee",
    ms: "Yuran perkhidmatan BXP",
    id: "Biaya layanan BXP",
  },
  platformSupport: {
    zh: "平台支持费",
    en: "Platform support fee",
    th: "ค่าสนับสนุนแพลตฟอร์ม",
    vi: "Phí hỗ trợ nền tảng",
    fil: "Platform support fee",
    ms: "Yuran sokongan platform",
    id: "Biaya dukungan platform",
  },
  dynamicCommission: {
    zh: "动态佣金",
    en: "Dynamic commission",
    th: "ค่าคอมมิชชันแบบไดนามิก",
    vi: "Hoa hồng động",
    fil: "Dynamic commission",
    ms: "Komisen dinamik",
    id: "Komisi dinamis",
  },
};

const DOC_LABEL: Record<string, L7> = {
  feeOverview: {
    zh: "费用总览",
    en: "Fee overview",
    th: "ภาพรวมค่าธรรมเนียม",
    vi: "Tổng quan phí",
    fil: "Fee overview",
    ms: "Gambaran yuran",
    id: "Ikhtisar biaya",
  },
  marketplaceCommission: {
    zh: "普通店佣金",
    en: "Marketplace commission",
    th: "ค่าคอมมิชชันร้านทั่วไป",
    vi: "Hoa hồng gian thường",
    fil: "Marketplace commission",
    ms: "Komisen marketplace",
    id: "Komisi marketplace",
  },
  transaction: {
    zh: "交易手续费",
    en: "Transaction fee",
    th: "ค่าธรรมเนียมธุรกรรม",
    vi: "Phí giao dịch",
    fil: "Transaction fee",
    ms: "Yuran transaksi",
    id: "Biaya transaksi",
  },
  infrastructure: FEE_LABEL.infrastructure,
  orderProcessing: FEE_LABEL.orderProcessing,
  commission: {
    zh: "平台佣金",
    en: "Platform commission",
    th: "ค่าคอมมิชชันแพลตฟอร์ม",
    vi: "Hoa hồng sàn",
    fil: "Platform commission",
    ms: "Komisen platform",
    id: "Komisi platform",
  },
  commissionCalc: {
    zh: "佣金与费用计算",
    en: "Commission & fee calculation",
    th: "การคำนวณค่าคอมและค่าธรรมเนียม",
    vi: "Cách tính hoa hồng và phí",
    fil: "Commission & fee calculation",
    ms: "Pengiraan komisen & yuran",
    id: "Perhitungan komisi & biaya",
  },
  bxp: {
    zh: "BXP 计划",
    en: "BXP program",
    th: "โปรแกรม BXP",
    vi: "Chương trình BXP",
    fil: "BXP program",
    ms: "Program BXP",
    id: "Program BXP",
  },
};

/** 中文底稿 → 文档 key，方便官方链接仍用中文 label 写在配置里 */
const DOC_KEY_BY_ZH: Record<string, string> = {
  费用总览: "feeOverview",
  普通店佣金: "marketplaceCommission",
  交易手续费: "transaction",
  平台基础设施费: "infrastructure",
  订单处理费: "orderProcessing",
  平台佣金: "commission",
  佣金与费用计算: "commissionCalc",
  "BXP 计划": "bxp",
};

const WAIVER: Record<string, Record<string, L7>> = {
  TH: {
    infrastructure: {
      zh: "过去 30 天订单量在 1–100 单的商家免收",
      en: "Waived for sellers with 1–100 orders in the past 30 days",
      th: "ยกเว้นสำหรับผู้ขายที่มีคำสั่งซื้อ 1–100 รายการใน 30 วันล่าสุด",
      vi: "Miễn cho người bán có 1–100 đơn trong 30 ngày qua",
      fil: "Waived for sellers with 1–100 orders in the past 30 days",
      ms: "Dikecualikan untuk penjual dengan 1–100 pesanan dalam 30 hari lalu",
      id: "Dibebaskan untuk penjual dengan 1–100 pesanan dalam 30 hari terakhir",
    },
  },
  PH: {
    orderProcessing: {
      zh: "新卖家（首次上架 90 天内）全免；老卖家每月前 50 单免收",
      en: "New sellers (first 90 days) fully waived; existing sellers: first 50 orders/month free",
      th: "ผู้ขายใหม่ (90 วันแรก) ยกเว้นทั้งหมด; ผู้ขายเก่า 50 ออเดอร์แรก/เดือน ฟรี",
      vi: "Seller mới (90 ngày đầu) miễn toàn bộ; seller cũ miễn 50 đơn đầu mỗi tháng",
      fil: "New sellers (first 90 days) fully waived; existing sellers: first 50 orders/month free",
      ms: "Penjual baharu (90 hari pertama) dikecualikan sepenuhnya; penjual lama: 50 pesanan pertama/bulan percuma",
      id: "Penjual baru (90 hari pertama) dibebaskan penuh; penjual lama: 50 pesanan pertama/bulan gratis",
    },
  },
  MY: {
    platformSupport: {
      zh: "部分商家可豁免，以卖家后台显示为准",
      en: "Some sellers may be waived; check Seller Center",
      th: "ผู้ขายบางรายอาจได้รับการยกเว้น โปรดดูที่ Seller Center",
      vi: "Một số seller có thể được miễn; xem Seller Center",
      fil: "Some sellers may be waived; check Seller Center",
      ms: "Sesetengah penjual mungkin dikecualikan; semak Seller Center",
      id: "Sebagian penjual bisa dibebaskan; cek Seller Center",
    },
  },
};

const RANGE_NOTE: Record<string, L7> = {
  TH: {
    zh: "普通店约 6.42%–11.77%，大部分类目为 10.70%，成人服装、鞋、箱包和多数服饰配件为 11.77%（请手动修改）",
    en: "Marketplace about 6.42%–11.77%; most categories 10.70%; adult clothing, shoes, bags and most fashion accessories 11.77% (enter manually)",
    th: "ร้านทั่วไปประมาณ 6.42%–11.77%; หมวดส่วนใหญ่ 10.70%; เสื้อผ้าผู้ใหญ่ รองเท้า กระเป๋า และเครื่องประดับแฟชั่นส่วนใหญ่ 11.77% (โปรดกรอกเอง)",
    vi: "Gian thường khoảng 6.42%–11.77%; hầu hết danh mục 10.70%; quần áo người lớn, giày, túi xách và đa số phụ kiện thời trang 11.77% (hãy nhập thủ công)",
    fil: "Marketplace about 6.42%–11.77%; most categories 10.70%; adult clothing, shoes, bags and most fashion accessories 11.77% (enter manually)",
    ms: "Marketplace kira-kira 6.42%–11.77%; kebanyakan kategori 10.70%; pakaian dewasa, kasut, beg dan kebanyakan aksesori fesyen 11.77% (masukkan secara manual)",
    id: "Marketplace sekitar 6.42%–11.77%; sebagian besar kategori 10.70%; pakaian dewasa, sepatu, tas, dan sebagian besar aksesori fesyen 11.77% (isi secara manual)",
  },
  VN: {
    zh: "普通店 1.5%–16%：电子类多在 2%–14%，服装、美妆多在 14%–16%，未列出类目默认 14%",
    en: "Marketplace 1.5%–16%: electronics often 2%–14%, fashion/beauty 14%–16%; unlisted categories default 14%",
    th: "ร้านทั่วไป 1.5%–16%: อิเล็กทรอนิกส์มัก 2%–14%, แฟชั่น/บิวตี้ 14%–16%; หมวดที่ไม่อยู่ในตารางค่าเริ่มต้น 14%",
    vi: "Gian thường 1.5%–16%: điện tử thường 2%–14%, thời trang/làm đẹp 14%–16%; danh mục chưa liệt kê mặc định 14%",
    fil: "Marketplace 1.5%–16%: electronics often 2%–14%, fashion/beauty 14%–16%; unlisted categories default 14%",
    ms: "Marketplace 1.5%–16%: elektronik sering 2%–14%, fesyen/kecantikan 14%–16%; kategori tidak tersenarai lalai 14%",
    id: "Marketplace 1.5%–16%: elektronik sering 2%–14%, fashion/kecantikan 14%–16%; kategori tidak terdaftar default 14%",
  },
  PH: {
    zh: "普通店 5.0%–7.3%：手机配件约 6.1%，美妆 6.8%，服装 7.3%（Mall 店最高 9.1%）",
    en: "Marketplace 5.0%–7.3%: phone accessories ~6.1%, beauty 6.8%, apparel 7.3% (Mall up to 9.1%)",
    th: "ร้านทั่วไป 5.0%–7.3%: อุปกรณ์มือถือ ~6.1%, บิวตี้ 6.8%, เสื้อผ้า 7.3% (Mall สูงสุด 9.1%)",
    vi: "Gian thường 5.0%–7.3%: phụ kiện điện thoại ~6.1%, làm đẹp 6.8%, thời trang 7.3% (Mall tới 9.1%)",
    fil: "Marketplace 5.0%–7.3%: phone accessories ~6.1%, beauty 6.8%, apparel 7.3% (Mall up to 9.1%)",
    ms: "Marketplace 5.0%–7.3%: aksesori telefon ~6.1%, kecantikan 6.8%, pakaian 7.3% (Mall sehingga 9.1%)",
    id: "Marketplace 5.0%–7.3%: aksesoris ponsel ~6.1%, kecantikan 6.8%, pakaian 7.3% (Mall hingga 9.1%)",
  },
  MY: {
    zh: "2026-10-31 起：非 BXP 电子配件约 12.96%、服饰配件 15.99%；BXP 卖家低 2.2–2.7 个百分点",
    en: "From 2026-10-31: non-BXP electronics accessories ~12.96%, fashion accessories 15.99%; BXP sellers ~2.2–2.7pp lower",
    th: "ตั้งแต่ 2026-10-31: ไม่ใช่ BXP อุปกรณ์อิเล็กทรอนิกส์ ~12.96%, อุปกรณ์แฟชั่น 15.99%; ผู้ขาย BXP ต่ำกว่าประมาณ 2.2–2.7 จุด",
    vi: "Từ 2026-10-31: non-BXP phụ kiện điện tử ~12.96%, phụ kiện thời trang 15.99%; seller BXP thấp hơn ~2.2–2.7 điểm %",
    fil: "From 2026-10-31: non-BXP electronics accessories ~12.96%, fashion accessories 15.99%; BXP sellers ~2.2–2.7pp lower",
    ms: "Dari 2026-10-31: bukan BXP aksesori elektronik ~12.96%, aksesori fesyen 15.99%; penjual BXP ~2.2–2.7pp lebih rendah",
    id: "Sejak 2026-10-31: non-BXP aksesoris elektronik ~12.96%, aksesoris fashion 15.99%; penjual BXP ~2.2–2.7pp lebih rendah",
  },
  SG: {
    zh: "2026-12-28 起按类目分档：多数类目及默认 11.99%（BXP 8.72%），宠物/部分母婴食品 7.63%（BXP 4.36%）；部分电子/厨电每件封顶 S$50",
    en: "From 2026-12-28 by category: most categories & default 11.99% (BXP 8.72%), pets/selected baby & food 7.63% (BXP 4.36%); some electronics/appliances capped at S$50/item",
    th: "ตั้งแต่ 2026-12-28 ตามหมวดหมู่: หมวดส่วนใหญ่และค่าเริ่มต้น 11.99% (BXP 8.72%), สัตว์เลี้ยง/แม่และเด็ก-อาหารบางหมวด 7.63% (BXP 4.36%); อิเล็กทรอนิกส์/เครื่องใช้ไฟฟ้าบางหมวดเพดาน S$50/ชิ้น",
    vi: "Từ 2026-12-28 theo danh mục: đa số & mặc định 11.99% (BXP 8.72%), thú cưng/một số mẹ & bé-thực phẩm 7.63% (BXP 4.36%); một số điện tử/gia dụng trần S$50/sp",
    fil: "From 2026-12-28 by category: most categories & default 11.99% (BXP 8.72%), pets/selected baby & food 7.63% (BXP 4.36%); some electronics/appliances capped at S$50/item",
    ms: "Dari 2026-12-28 mengikut kategori: kebanyakan & lalai 11.99% (BXP 8.72%), haiwan/bayi & makanan terpilih 7.63% (BXP 4.36%); sesetengah elektronik/perkakas had S$50/item",
    id: "Sejak 2026-12-28 per kategori: sebagian besar & default 11.99% (BXP 8.72%), hewan/bayi & makanan tertentu 7.63% (BXP 4.36%); sebagian elektronik/peralatan rumah tangga capped S$50/item",
  },
  ID: {
    zh: "普通店约 2.5%–12.2%：默认按手机配件 10%、服饰美妆 9.25% 计算；手机和平板为 4.75%，其他类目请手动修改（含税）",
    en: "Marketplace about 2.5%–12.2%: defaults are 10% for phone accessories and 9.25% for fashion/beauty; phones and tablets are 4.75%; enter other categories manually (tax-inclusive)",
    th: "ร้านทั่วไปประมาณ 2.5%–12.2%: ค่าเริ่มต้นคืออุปกรณ์เสริมมือถือ 10% และแฟชั่น/บิวตี้ 9.25%; มือถือและแท็บเล็ต 4.75%; หมวดอื่นโปรดกรอกเอง (รวมภาษี)",
    vi: "Gian thường khoảng 2.5%–12.2%: mặc định 10% cho phụ kiện điện thoại và 9.25% cho thời trang/làm đẹp; điện thoại và máy tính bảng 4.75%; danh mục khác hãy nhập thủ công (đã gồm thuế)",
    fil: "Marketplace about 2.5%–12.2%: defaults are 10% for phone accessories and 9.25% for fashion/beauty; phones and tablets are 4.75%; enter other categories manually (tax-inclusive)",
    ms: "Marketplace kira-kira 2.5%–12.2%: lalai 10% untuk aksesori telefon dan 9.25% untuk fesyen/kecantikan; telefon dan tablet 4.75%; masukkan kategori lain secara manual (termasuk cukai)",
    id: "Marketplace sekitar 2.5%–12.2%: default 10% untuk aksesori ponsel dan 9.25% untuk fashion/kecantikan; ponsel dan tablet 4.75%; isi kategori lain secara manual (termasuk pajak)",
  },
};

const NOTES: Record<string, L7[]> = {
  TH: [
    {
      zh: "2027-01-01 起泰国对快递和国际邮政进口包裹按法定税率征收关税，最高 30%；本工具默认按 30% 估算，请按自己的类目修改",
      en: "From 2027-01-01 Thailand charges statutory import duty, up to 30%, on express and international postal parcels; this tool defaults to 30%, so adjust it for your category",
      th: "ตั้งแต่ 2027-01-01 ไทยเก็บอากรขาเข้าตามพิกัดอัตราศุลกากร สูงสุด 30% สำหรับพัสดุขนส่งด่วนและไปรษณีย์ระหว่างประเทศ เครื่องมือนี้ตั้งค่าเริ่มต้น 30% โปรดปรับตามหมวดสินค้าของคุณ",
      vi: "Từ 2027-01-01 Thái Lan áp thuế nhập khẩu theo biểu thuế luật định, tối đa 30%, với bưu kiện chuyển phát nhanh và bưu chính quốc tế; công cụ mặc định 30%, hãy điều chỉnh theo danh mục của bạn",
      fil: "From 2027-01-01 Thailand charges statutory import duty, up to 30%, on express and international postal parcels; this tool defaults to 30%, so adjust it for your category",
      ms: "Dari 2027-01-01 Thailand mengenakan duti import berkanun, sehingga 30%, ke atas bungkusan ekspres dan pos antarabangsa; alat ini menetapkan 30% secara lalai, sila laraskan mengikut kategori anda",
      id: "Sejak 2027-01-01 Thailand mengenakan bea masuk sesuai tarif undang-undang, maksimal 30%, untuk paket ekspres dan pos internasional; alat ini memakai default 30%, sesuaikan dengan kategori Anda",
    },
    {
      zh: "2026-12-01（首批）/ 2027-01-01（二批）至 2027-05-31：符合条件的泰国本土小微卖家销售泰国制造商品可享临时降费（强制费用合计约 11.24%–17.66%，电子类和跨境店不适用）；细则以卖家后台为准，本工具仍按现行标准费率估算",
      en: "2026-12-01 (batch 1) / 2027-01-01 (batch 2) to 2027-05-31: eligible Thai local SMEs selling Thai-made goods get temporary fee relief (mandatory fees about 11.24%–17.66% combined; electronics and cross-border shops excluded). Confirm in Seller Center; this tool still uses current standard rates",
      th: "2026-12-01 (รอบ 1) / 2027-01-01 (รอบ 2) ถึง 2027-05-31: ผู้ขายรายย่อยในไทยที่มีสิทธิ์และขายสินค้าที่ผลิตในไทยได้ลดค่าธรรมเนียมชั่วคราว (ค่าธรรมเนียมบังคับรวมประมาณ 11.24%–17.66% ไม่รวมอิเล็กทรอนิกส์และร้านข้ามพรมแดน); ดูรายละเอียดใน Seller Center เครื่องมือนี้ยังใช้อัตรามาตรฐานปัจจุบัน",
      vi: "2026-12-01 (đợt 1) / 2027-01-01 (đợt 2) đến 2027-05-31: SME nội địa Thái Lan đủ điều kiện bán hàng sản xuất tại Thái Lan được giảm phí tạm thời (tổng phí bắt buộc khoảng 11.24%–17.66%; không áp dụng cho điện tử và gian hàng xuyên biên giới). Xác nhận trên Seller Center; công cụ này vẫn dùng mức chuẩn hiện hành",
      fil: "2026-12-01 (batch 1) / 2027-01-01 (batch 2) to 2027-05-31: eligible Thai local SMEs selling Thai-made goods get temporary fee relief (mandatory fees about 11.24%–17.66% combined; electronics and cross-border shops excluded). Confirm in Seller Center; this tool still uses current standard rates",
      ms: "2026-12-01 (kumpulan 1) / 2027-01-01 (kumpulan 2) hingga 2027-05-31: PKS tempatan Thailand yang layak dan menjual barangan buatan Thailand mendapat pengurangan yuran sementara (jumlah yuran wajib kira-kira 11.24%–17.66%; elektronik dan kedai rentas sempadan dikecualikan). Sahkan di Seller Center; alat ini masih menggunakan kadar standard semasa",
      id: "2026-12-01 (gelombang 1) / 2027-01-01 (gelombang 2) hingga 2027-05-31: UMKM lokal Thailand yang memenuhi syarat dan menjual produk buatan Thailand mendapat potongan biaya sementara (total biaya wajib sekitar 11.24%–17.66%; elektronik dan toko lintas negara dikecualikan). Konfirmasi di Seller Center; alat ini masih memakai tarif standar saat ini",
    },
    {
      zh: "2027 年 1 月启用新版普通店佣金表（官方页面同时写有 1 月 1 日和 1 月 7 日），大部分类目为 10.70%",
      en: "A new marketplace commission table takes effect in January 2027 (the official page shows both 1 Jan and 7 Jan); most categories are 10.70%",
      th: "ตารางค่าคอมร้านทั่วไปฉบับใหม่เริ่มใช้ในเดือนมกราคม 2027 (หน้าทางการระบุทั้ง 1 ม.ค. และ 7 ม.ค.); หมวดส่วนใหญ่ 10.70%",
      vi: "Bảng hoa hồng gian thường mới áp dụng từ tháng 1/2027 (trang chính thức ghi cả 1/1 và 7/1); hầu hết danh mục là 10.70%",
      fil: "A new marketplace commission table takes effect in January 2027 (the official page shows both 1 Jan and 7 Jan); most categories are 10.70%",
      ms: "Jadual komisen marketplace baharu berkuat kuasa pada Januari 2027 (halaman rasmi menyatakan 1 Jan dan 7 Jan); kebanyakan kategori 10.70%",
      id: "Tabel komisi marketplace baru berlaku Januari 2027 (halaman resmi mencantumkan 1 Jan dan 7 Jan); sebagian besar kategori 10.70%",
    },
    {
      zh: "2026-05-06 起电商增长服务费调为 6.96%（电子）/ 8.03%（其他）；近 30 天 GMV 低于 10,000 泰铢的泰国本土普通店为 6.42% / 7.49%",
      en: "From 2026-05-06 commerce growth fee is 6.96% (electronics) / 8.03% (other); Thai local marketplace sellers with GMV below THB 10,000 in the last 30 days pay 6.42% / 7.49%",
      th: "ตั้งแต่ 2026-05-06 ค่าธรรมเนียมเติบโตอีคอมเมิร์ซเป็น 6.96% (อิเล็กทรอนิกส์) / 8.03% (อื่น); ร้านค้าทั่วไปในประเทศไทยที่มียอด GMV 30 วันล่าสุดต่ำกว่า 10,000 บาท ชำระ 6.42% / 7.49%",
      vi: "Từ 2026-05-06 phí tăng trưởng thương mại là 6.96% (điện tử) / 8.03% (khác); gian thường nội địa Thái Lan có GMV 30 ngày gần nhất dưới 10.000 THB trả 6.42% / 7.49%",
      fil: "From 2026-05-06 commerce growth fee is 6.96% (electronics) / 8.03% (other); Thai local marketplace sellers with GMV below THB 10,000 in the last 30 days pay 6.42% / 7.49%",
      ms: "Dari 2026-05-06 yuran pertumbuhan e-dagang ialah 6.96% (elektronik) / 8.03% (lain); penjual marketplace tempatan Thailand dengan GMV bawah THB 10,000 dalam 30 hari lalu membayar 6.42% / 7.49%",
      id: "Sejak 2026-05-06 biaya pertumbuhan e-commerce adalah 6.96% (elektronik) / 8.03% (lainnya); penjual marketplace lokal Thailand dengan GMV di bawah THB 10.000 dalam 30 hari terakhir membayar 6.42% / 7.49%",
    },
    {
      zh: "2026-03-21 起交易手续费基数加回平台补贴，费率仍为 3.21%",
      en: "From 2026-03-21 transaction fee base adds back platform subsidy; rate stays 3.21%",
      th: "ตั้งแต่ 2026-03-21 ฐานค่าธรรมเนียมธุรกรรมบวกเงินสนับสนุนแพลตฟอร์มกลับ; อัตรายัง 3.21%",
      vi: "Từ 2026-03-21 cơ sở phí giao dịch cộng lại trợ giá nền tảng; tỷ lệ vẫn 3.21%",
      fil: "From 2026-03-21 transaction fee base adds back platform subsidy; rate stays 3.21%",
      ms: "Dari 2026-03-21 asas yuran transaksi menambah semula subsidi platform; kadar kekal 3.21%",
      id: "Sejak 2026-03-21 basis biaya transaksi menambahkan kembali subsidi platform; tarif tetap 3.21%",
    },
    {
      zh: "预售商品另收 2.14% 预售服务费（本工具未计入）",
      en: "Pre-order items add a 2.14% pre-order service fee (not included in this tool)",
      th: "สินค้าพรีออเดอร์มีค่าบริการพรีออเดอร์เพิ่ม 2.14% (เครื่องมือนี้ยังไม่นับ)",
      vi: "Hàng đặt trước thêm phí dịch vụ 2.14% (công cụ này chưa tính)",
      fil: "Pre-order items add a 2.14% pre-order service fee (not included in this tool)",
      ms: "Item pra-pesan menambah yuran perkhidmatan 2.14% (tidak termasuk dalam alat ini)",
      id: "Barang pre-order menambah biaya layanan 2.14% (belum dihitung di alat ini)",
    },
  ],
  VN: [
    {
      zh: "据报道，北京时间 2027-01-01 08:00 起下单的跨境企业商家订单，平台从结算款中代扣 1% 企业所得税（本工具未计入）",
      en: "Reportedly, for cross-border corporate sellers' orders placed from 2027-01-01 08:00 Beijing time, the platform withholds 1% corporate income tax from settlement (not included in this tool)",
      th: "มีรายงานว่าสำหรับคำสั่งซื้อของผู้ขายนิติบุคคลข้ามพรมแดนตั้งแต่ 2027-01-01 08:00 น. เวลาปักกิ่ง แพลตฟอร์มจะหักภาษีเงินได้นิติบุคคล 1% จากยอดชำระ (เครื่องมือนี้ยังไม่รวม)",
      vi: "Theo báo chí, với đơn của người bán doanh nghiệp xuyên biên giới đặt từ 08:00 ngày 2027-01-01 (giờ Bắc Kinh), sàn khấu trừ 1% thuế thu nhập doanh nghiệp khi quyết toán (công cụ chưa tính)",
      fil: "Reportedly, for cross-border corporate sellers' orders placed from 2027-01-01 08:00 Beijing time, the platform withholds 1% corporate income tax from settlement (not included in this tool)",
      ms: "Dilaporkan bahawa bagi pesanan penjual syarikat rentas sempadan mulai 2027-01-01 08:00 waktu Beijing, platform menahan 1% cukai pendapatan korporat daripada penyelesaian (tidak termasuk dalam alat ini)",
      id: "Dilaporkan bahwa untuk pesanan penjual perusahaan lintas negara sejak 2027-01-01 08.00 waktu Beijing, platform memotong 1% pajak penghasilan badan dari penyelesaian dana (belum dihitung di alat ini)",
    },
    {
      zh: "2026-12-07 起买家责任退货的退货运费改由普通店承担 100%（Mall 店 50%），建议适当调高退货率或物流成本",
      en: "From 2026-12-07 marketplace sellers bear 100% of return shipping on buyer-fault returns (Mall 50%); consider raising return rate or logistics buffer",
      th: "ตั้งแต่ 2026-12-07 ร้านทั่วไปต้องรับผิดชอบค่าส่งคืน 100% สำหรับการคืนที่ผู้ซื้อเป็นฝ่ายผิด (Mall 50%) แนะนำเผื่ออัตราคืนสินค้าหรือค่าขนส่งเพิ่ม",
      vi: "Từ 2026-12-07 gian thường chịu 100% phí vận chuyển hoàn hàng lỗi do người mua (Mall 50%); nên tăng tỷ lệ hoàn hoặc dự phòng logistics",
      fil: "From 2026-12-07 marketplace sellers bear 100% of return shipping on buyer-fault returns (Mall 50%); consider raising return rate or logistics buffer",
      ms: "Dari 2026-12-07 penjual marketplace menanggung 100% kos penghantaran pulangan atas sebab pembeli (Mall 50%); pertimbangkan naikkan kadar pulangan atau kos logistik",
      id: "Sejak 2026-12-07 penjual marketplace menanggung 100% ongkir retur karena kesalahan pembeli (Mall 50%); pertimbangkan menaikkan rasio retur atau buffer logistik",
    },
    {
      zh: "2026-05-09 起交易手续费由 3.21% 上调至 6%",
      en: "From 2026-05-09 transaction fee rose from 3.21% to 6%",
      th: "ตั้งแต่ 2026-05-09 ค่าธรรมเนียมธุรกรรมขึ้นจาก 3.21% เป็น 6%",
      vi: "Từ 2026-05-09 phí giao dịch tăng từ 3.21% lên 6%",
      fil: "From 2026-05-09 transaction fee rose from 3.21% to 6%",
      ms: "Dari 2026-05-09 yuran transaksi naik dari 3.21% ke 6%",
      id: "Sejak 2026-05-09 biaya transaksi naik dari 3.21% ke 6%",
    },
    {
      zh: "2026-10-21 起按广告投放占比从 6% 减免 0.5–1.5 个百分点，各档不叠加；本工具按 6% 估算",
      en: "From 2026-10-21 the 6% transaction fee is reduced by 0.5–1.5 percentage points based on ad spend ratio; tiers do not stack; this tool estimates 6%",
      th: "ตั้งแต่ 2026-10-21 ค่าธรรมเนียมธุรกรรม 6% ลดลง 0.5–1.5 จุดเปอร์เซ็นต์ตามสัดส่วนค่าโฆษณา โดยแต่ละระดับไม่นำมารวมกัน เครื่องมือนี้ประมาณที่ 6%",
      vi: "Từ 2026-10-21 phí giao dịch 6% được giảm 0.5–1.5 điểm phần trăm theo tỷ lệ chi tiêu quảng cáo; các mức không cộng dồn; công cụ này ước tính 6%",
      fil: "From 2026-10-21 the 6% transaction fee is reduced by 0.5–1.5 percentage points based on ad spend ratio; tiers do not stack; this tool estimates 6%",
      ms: "Dari 2026-10-21 yuran transaksi 6% dikurangkan sebanyak 0.5–1.5 mata peratusan berdasarkan nisbah perbelanjaan iklan; peringkat tidak digabungkan; alat ini menganggarkan 6%",
      id: "Sejak 2026-10-21 biaya transaksi 6% dikurangi 0,5–1,5 poin persentase berdasarkan rasio belanja iklan; tingkatan tidak digabungkan; alat ini memperkirakan 6%",
    },
    {
      zh: "2026-07-03 起普通店佣金按三级类目收取（原固定 5%）",
      en: "From 2026-07-03 marketplace commission is by L3 category (was a flat 5%)",
      th: "ตั้งแต่ 2026-07-03 ค่าคอมร้านทั่วไปคิดตามหมวดระดับ 3 (เดิมคงที่ 5%)",
      vi: "Từ 2026-07-03 hoa hồng gian thường theo danh mục cấp 3 (trước đây cố định 5%)",
      fil: "From 2026-07-03 marketplace commission is by L3 category (was a flat 5%)",
      ms: "Dari 2026-07-03 komisen marketplace mengikut kategori L3 (dahulu rata 5%)",
      id: "Sejak 2026-07-03 komisi marketplace menurut kategori L3 (sebelumnya flat 5%)",
    },
    {
      zh: "订单处理费 3,000 越南盾/单（2025-10-27 起）",
      en: "Order processing fee ₫3,000 per order (from 2025-10-27)",
      th: "ค่าดำเนินการคำสั่งซื้อ ₫3,000 ต่อออเดอร์ (ตั้งแต่ 2025-10-27)",
      vi: "Phí xử lý đơn ₫3.000/đơn (từ 2025-10-27)",
      fil: "Order processing fee ₫3,000 per order (from 2025-10-27)",
      ms: "Yuran pemprosesan pesanan ₫3,000 setiap pesanan (dari 2025-10-27)",
      id: "Biaya pemrosesan pesanan ₫3.000 per pesanan (sejak 2025-10-27)",
    },
    {
      zh: "2026-10-12 起超过 10kg 的包裹另收物流服务费（本工具未计入）",
      en: "From 2026-10-12 packages over 10kg add a logistics service fee (not included here)",
      th: "ตั้งแต่ 2026-10-12 พัสดุเกิน 10 กก. มีค่าบริการโลจิสติกส์เพิ่ม (ยังไม่นับในเครื่องมือนี้)",
      vi: "Từ 2026-10-12 kiện trên 10kg thêm phí dịch vụ logistics (chưa tính ở đây)",
      fil: "From 2026-10-12 packages over 10kg add a logistics service fee (not included here)",
      ms: "Dari 2026-10-12 bungkusan melebihi 10kg menambah yuran logistik (tidak termasuk di sini)",
      id: "Sejak 2026-10-12 paket di atas 10kg menambah biaya layanan logistik (belum dihitung di sini)",
    },
    {
      zh: "2027-01-01 起增值税减免结束，原先适用 8% VAT 的商品恢复为 10%",
      en: "From 2027-01-01 the VAT reduction has ended; goods previously taxed at 8% are back at 10%",
      th: "ตั้งแต่ 2027-01-01 มาตรการลด VAT สิ้นสุดลง สินค้าที่เคยใช้อัตรา 8% กลับไปเป็น 10%",
      vi: "Từ 2027-01-01 chính sách giảm thuế GTGT kết thúc; hàng hóa trước đây chịu 8% trở lại 10%",
      fil: "From 2027-01-01 the VAT reduction has ended; goods previously taxed at 8% are back at 10%",
      ms: "Dari 2027-01-01 pengurangan VAT telah tamat; barangan yang sebelum ini dikenakan 8% kembali kepada 10%",
      id: "Sejak 2027-01-01 pengurangan PPN berakhir; barang yang sebelumnya dikenai 8% kembali menjadi 10%",
    },
  ],
  PH: [
    {
      zh: "2026-09-01 起订单处理费优惠结束，由 ₱3 恢复为 ₱5",
      en: "From 2026-09-01 order processing promo ended; fee returned from ₱3 to ₱5",
      th: "ตั้งแต่ 2026-09-01 โปรโมชันค่าดำเนินการสิ้นสุด; ค่าธรรมเนียมกลับจาก ₱3 เป็น ₱5",
      vi: "Từ 2026-09-01 hết ưu đãi phí xử lý đơn; từ ₱3 trở lại ₱5",
      fil: "Mula 2026-09-01 natapos ang promo sa order processing; bumalik ang fee mula ₱3 papuntang ₱5",
      ms: "Dari 2026-09-01 promo yuran pemprosesan tamat; yuran kembali dari ₱3 ke ₱5",
      id: "Sejak 2026-09-01 promo biaya pemrosesan berakhir; biaya kembali dari ₱3 ke ₱5",
    },
    {
      zh: "2026-11-01 起卖家增长费对所有订单收取：电子/食品/大家电/宠物用品 1%，其他 1.5%；本工具“其他品类”按 1.5% 估算",
      en: "From 2026-11-01 seller growth fee applies to all orders: electronics/food/large appliances/pet supplies 1%, others 1.5%; this tool estimates 1.5% for other categories",
      th: "ตั้งแต่ 2026-11-01 ค่าเติบโตผู้ขายคิดกับทุกออเดอร์: อิเล็กทรอนิกส์/อาหาร/เครื่องใช้ไฟฟ้าขนาดใหญ่/สินค้าสัตว์เลี้ยง 1%, อื่น 1.5%; เครื่องมือนี้ประมาณหมวดอื่นที่ 1.5%",
      vi: "Từ 2026-11-01 phí tăng trưởng người bán áp dụng cho mọi đơn: điện tử/thực phẩm/điện máy lớn/đồ dùng thú cưng 1%, khác 1.5%; công cụ này ước tính 1.5% cho danh mục khác",
      fil: "From 2026-11-01 seller growth fee applies to all orders: electronics/food/large appliances/pet supplies 1%, others 1.5%; this tool estimates 1.5% for other categories",
      ms: "Dari 2026-11-01 yuran pertumbuhan penjual dikenakan pada semua pesanan: elektronik/makanan/alatan besar/bekalan haiwan 1%, lain 1.5%; alat ini menganggarkan 1.5% untuk kategori lain",
      id: "Sejak 2026-11-01 biaya pertumbuhan penjual berlaku untuk semua pesanan: elektronik/makanan/elektronik besar/perlengkapan hewan 1%, lainnya 1.5%; alat ini memperkirakan 1.5% untuk kategori lain",
    },
    {
      zh: "2026-07-23 起交易手续费 2.24%，基数 = 商家折扣后价格 + 买家支付的运费，不扣除平台补贴",
      en: "From 2026-07-23 transaction fee is 2.24% of (price after seller discount + buyer-paid shipping); platform subsidies are not deducted",
      th: "ตั้งแต่ 2026-07-23 ค่าธรรมเนียมธุรกรรม 2.24% คิดจากราคาหลังหักส่วนลดผู้ขาย + ค่าจัดส่งที่ผู้ซื้อชำระ โดยไม่หักเงินสนับสนุนแพลตฟอร์ม",
      vi: "Từ 2026-07-23 phí giao dịch là 2.24% của (giá sau giảm giá người bán + phí vận chuyển người mua trả); không trừ trợ giá nền tảng",
      fil: "From 2026-07-23 transaction fee is 2.24% of (price after seller discount + buyer-paid shipping); platform subsidies are not deducted",
      ms: "Dari 2026-07-23 yuran transaksi ialah 2.24% daripada (harga selepas diskaun penjual + kos penghantaran dibayar pembeli); subsidi platform tidak ditolak",
      id: "Sejak 2026-07-23 biaya transaksi adalah 2.24% dari (harga setelah diskon penjual + ongkir yang dibayar pembeli); subsidi platform tidak dikurangkan",
    },
  ],
  MY: [
    {
      zh: "2026-10-31 起启用新佣金表（本工具默认值已按新表）",
      en: "From 2026-10-31 a new commission table applies (tool defaults already use it)",
      th: "ตั้งแต่ 2026-10-31 ใช้ตารางค่าคอมใหม่ (ค่าเริ่มต้นของเครื่องมือใช้ตารางใหม่แล้ว)",
      vi: "Từ 2026-10-31 áp dụng bảng hoa hồng mới (mặc định công cụ đã theo bảng mới)",
      fil: "From 2026-10-31 a new commission table applies (tool defaults already use it)",
      ms: "Dari 2026-10-31 jadual komisen baharu diguna (lalai alat sudah mengikutnya)",
      id: "Sejak 2026-10-31 tabel komisi baru berlaku (default alat sudah mengikutinya)",
    },
    {
      zh: "2026-02-15 起新增平台支持费 RM0.54/单",
      en: "From 2026-02-15 platform support fee RM0.54 per order was added",
      th: "ตั้งแต่ 2026-02-15 เพิ่มค่าสนับสนุนแพลตฟอร์ม RM0.54 ต่อออเดอร์",
      vi: "Từ 2026-02-15 thêm phí hỗ trợ nền tảng RM0.54/đơn",
      fil: "From 2026-02-15 platform support fee RM0.54 per order was added",
      ms: "Dari 2026-02-15 yuran sokongan platform RM0.54 setiap pesanan ditambah",
      id: "Sejak 2026-02-15 biaya dukungan platform RM0.54 per pesanan ditambahkan",
    },
    {
      zh: "2026-02-15 起交易手续费基数不再扣除平台补贴，费率仍为 3.78%",
      en: "From 2026-02-15 transaction fee base no longer subtracts platform subsidy; rate stays 3.78%",
      th: "ตั้งแต่ 2026-02-15 ฐานค่าธรรมเนียมธุรกรรมไม่หักเงินสนับสนุนแพลตฟอร์มแล้ว; อัตรายัง 3.78%",
      vi: "Từ 2026-02-15 cơ sở phí giao dịch không còn trừ trợ giá nền tảng; tỷ lệ vẫn 3.78%",
      fil: "From 2026-02-15 transaction fee base no longer subtracts platform subsidy; rate stays 3.78%",
      ms: "Dari 2026-02-15 asas yuran transaksi tidak lagi tolak subsidi platform; kadar kekal 3.78%",
      id: "Sejak 2026-02-15 basis biaya transaksi tidak lagi mengurangi subsidi platform; tarif tetap 3.78%",
    },
    {
      zh: "SST 对商品的税率因类目而异（0/5/10%），8% 为默认估算，请按商品核实",
      en: "SST on goods varies by category (0/5/10%); 8% is the default estimate—verify for your SKU",
      th: "SST ของสินค้าต่างกันตามหมวด (0/5/10%); 8% เป็นค่าประมาณเริ่มต้น—โปรดตรวจตามสินค้า",
      vi: "SST theo danh mục hàng (0/5/10%); 8% là ước tính mặc định—hãy đối chiếu SKU",
      fil: "SST on goods varies by category (0/5/10%); 8% is the default estimate—verify for your SKU",
      ms: "SST barangan berbeza mengikut kategori (0/5/10%); 8% ialah anggaran lalai—sahkan untuk SKU anda",
      id: "SST barang berbeda menurut kategori (0/5/10%); 8% adalah estimasi default—verifikasi untuk SKU Anda",
    },
  ],
  SG: [
    {
      zh: "2026-12-28 起启用新类目佣金表：多数类目及默认升至 11.99% / BXP 8.72%（原 9.81% / 7.085%）；本工具电子类平台佣金自动按每件 S$50 封顶，家具 S$30、黄金饰品 S$60 等其他类目封顶未自动计算",
      en: "From 2026-12-28 new category commission table applies: most categories & default rise to 11.99% / BXP 8.72% (was 9.81% / 7.085%); this tool caps electronics platform commission at S$50/item; other caps such as furniture S$30 and gold jewellery S$60 are not applied automatically",
      th: "ตั้งแต่ 2026-12-28 ใช้ตารางค่าคอมใหม่ตามหมวด: หมวดส่วนใหญ่และค่าเริ่มต้นขึ้นเป็น 11.99% / BXP 8.72% (เดิม 9.81% / 7.085%); เครื่องมือนี้จำกัดค่าคอมแพลตฟอร์มของอิเล็กทรอนิกส์ที่ S$50/ชิ้น ส่วนเพดานอื่น เช่น เฟอร์นิเจอร์ S$30 และเครื่องประดับทอง S$60 ยังไม่คำนวณอัตโนมัติ",
      vi: "Từ 2026-12-28 áp dụng bảng hoa hồng mới theo danh mục: đa số và mặc định tăng lên 11.99% / BXP 8.72% (trước đây 9.81% / 7.085%); công cụ giới hạn hoa hồng sàn cho điện tử ở S$50/sản phẩm; các mức khác như nội thất S$30 và trang sức vàng S$60 chưa được tự động áp dụng",
      fil: "From 2026-12-28 new category commission table applies: most categories & default rise to 11.99% / BXP 8.72% (was 9.81% / 7.085%); this tool caps electronics platform commission at S$50/item; other caps such as furniture S$30 and gold jewellery S$60 are not applied automatically",
      ms: "Dari 2026-12-28 jadual komisen kategori baharu bermula: kebanyakan kategori & lalai naik ke 11.99% / BXP 8.72% (asalnya 9.81% / 7.085%); alat ini mengehadkan komisen platform elektronik kepada S$50/item; had lain seperti perabot S$30 dan barang kemas emas S$60 tidak digunakan secara automatik",
      id: "Sejak 2026-12-28 tabel komisi kategori baru berlaku: sebagian besar kategori & default naik menjadi 11.99% / BXP 8.72% (sebelumnya 9.81% / 7.085%); alat ini membatasi komisi platform elektronik S$50/item; batas lain seperti furnitur S$30 dan perhiasan emas S$60 belum diterapkan otomatis",
    },
    {
      zh: "2025-10-01 起交易手续费由 2.18% 上调至 3.27%",
      en: "From 2025-10-01 transaction fee rose from 2.18% to 3.27%",
      th: "ตั้งแต่ 2025-10-01 ค่าธรรมเนียมธุรกรรมขึ้นจาก 2.18% เป็น 3.27%",
      vi: "Từ 2025-10-01 phí giao dịch tăng từ 2.18% lên 3.27%",
      fil: "From 2025-10-01 transaction fee rose from 2.18% to 3.27%",
      ms: "Dari 2025-10-01 yuran transaksi naik dari 2.18% ke 3.27%",
      id: "Sejak 2025-10-01 biaya transaksi naik dari 2.18% ke 3.27%",
    },
    {
      zh: "2026-04-01 起交易手续费基数加回平台补贴",
      en: "From 2026-04-01 transaction fee base adds back platform subsidy",
      th: "ตั้งแต่ 2026-04-01 ฐานค่าธรรมเนียมธุรกรรมบวกเงินสนับสนุนแพลตฟอร์มกลับ",
      vi: "Từ 2026-04-01 cơ sở phí giao dịch cộng lại trợ giá nền tảng",
      fil: "From 2026-04-01 transaction fee base adds back platform subsidy",
      ms: "Dari 2026-04-01 asas yuran transaksi menambah semula subsidi platform",
      id: "Sejak 2026-04-01 basis biaya transaksi menambahkan kembali subsidi platform",
    },
    {
      zh: "预售商品另收 1.09% 服务费（本工具未计入）",
      en: "Pre-order items add a 1.09% service fee (not included in this tool)",
      th: "สินค้าพรีออเดอร์มีค่าบริการเพิ่ม 1.09% (ยังไม่นับในเครื่องมือนี้)",
      vi: "Hàng đặt trước thêm phí dịch vụ 1.09% (công cụ này chưa tính)",
      fil: "Pre-order items add a 1.09% service fee (not included in this tool)",
      ms: "Item pra-pesan menambah yuran perkhidmatan 1.09% (tidak termasuk dalam alat ini)",
      id: "Barang pre-order menambah biaya layanan 1.09% (belum dihitung di alat ini)",
    },
  ],
  ID: [
    {
      zh: "2026-12-22 起平台启动新一轮平台佣金、动态佣金及折扣调整，公开表尚未更新，请务必按卖家后台实际费率填写",
      en: "From 2026-12-22 platform began adjusting platform commission, dynamic commission and discounts; public table is not yet updated—match rates to Seller Center",
      th: "ตั้งแต่ 2026-12-22 แพลตฟอร์มเริ่มปรับค่าคอมแพลตฟอร์ม ค่าคอมไดนามิก และส่วนลด ตารางสาธารณะยังไม่ครบ—โปรดกรอกตามอัตราจริงใน Seller Center",
      vi: "Từ 2026-12-22 sàn bắt đầu điều chỉnh hoa hồng nền tảng, hoa hồng động và chiết khấu; bảng công khai chưa cập nhật đủ—hãy đối chiếu Seller Center",
      fil: "From 2026-12-22 platform began adjusting platform commission, dynamic commission and discounts; public table is not yet updated—match rates to Seller Center",
      ms: "Dari 2026-12-22 platform mula melaras komisen platform, komisen dinamik dan diskaun; jadual awam belum dikemas kini—padankan dengan Seller Center",
      id: "Sejak 2026-12-22 platform menyesuaikan komisi platform, komisi dinamis, dan diskon komisi; tabel publik belum diperbarui—cocokkan dengan Seller Center",
    },
    {
      zh: "2026-09-16 起动态佣金封顶由 Rp650,000 下调至 Rp60,000/件",
      en: "From 2026-09-16 dynamic commission cap fell from Rp650,000 to Rp60,000 per item",
      th: "ตั้งแต่ 2026-09-16 เพดานค่าคอมแบบไดนามิกลดจาก Rp650,000 เป็น Rp60,000 ต่อชิ้น",
      vi: "Từ 2026-09-16 trần hoa hồng động giảm từ Rp650.000 xuống Rp60.000/sp",
      fil: "From 2026-09-16 dynamic commission cap fell from Rp650,000 to Rp60,000 per item",
      ms: "Dari 2026-09-16 had komisen dinamik turun dari Rp650,000 ke Rp60,000 setiap item",
      id: "Sejak 2026-09-16 batas komisi dinamis turun dari Rp650.000 menjadi Rp60.000 per item",
    },
    {
      zh: "2026-05-18 起动态佣金按类目 3%–8%（电子约 3%，服饰、玩具等多为 8%）",
      en: "From 2026-05-18 dynamic commission is 3%–8% by category (electronics ~3%; fashion/toys often 8%)",
      th: "ตั้งแต่ 2026-05-18 ค่าคอมแบบไดนามิก 3%–8% ตามหมวด (อิเล็กทรอนิกส์ ~3%; แฟชั่น/ของเล่นมัก 8%)",
      vi: "Từ 2026-05-18 hoa hồng động 3%–8% theo danh mục (điện tử ~3%; thời trang/đồ chơi thường 8%)",
      fil: "From 2026-05-18 dynamic commission is 3%–8% by category (electronics ~3%; fashion/toys often 8%)",
      ms: "Dari 2026-05-18 komisen dinamik 3%–8% mengikut kategori (elektronik ~3%; fesyen/mainan sering 8%)",
      id: "Sejak 2026-05-18 komisi dinamis 3%–8% menurut kategori (elektronik ~3%; fashion/mainan sering 8%)",
    },
    {
      zh: "预售商品另收 3% 服务费（本工具未计入）",
      en: "Pre-order items add a 3% service fee (not included in this tool)",
      th: "สินค้าพรีออเดอร์มีค่าบริการเพิ่ม 3% (ยังไม่นับในเครื่องมือนี้)",
      vi: "Hàng đặt trước thêm phí dịch vụ 3% (công cụ này chưa tính)",
      fil: "Pre-order items add a 3% service fee (not included in this tool)",
      ms: "Item pra-pesan menambah yuran perkhidmatan 3% (tidak termasuk dalam alat ini)",
      id: "Barang pre-order menambah biaya layanan 3% (belum dihitung di alat ini)",
    },
    {
      zh: "每单另收物流服务费 Rp540–Rp5,060（本工具未自动计入），请加入物流成本",
      en: "Each order has an additional logistics service fee of Rp540–Rp5,060 (not included automatically); add it to your logistics cost",
      th: "แต่ละคำสั่งซื้อมีค่าบริการโลจิสติกส์เพิ่ม Rp540–Rp5,060 (เครื่องมือนี้ไม่รวมให้อัตโนมัติ) โปรดเพิ่มในต้นทุนโลจิสติกส์",
      vi: "Mỗi đơn có thêm phí dịch vụ logistics Rp540–Rp5.060 (công cụ chưa tự động tính); hãy cộng vào chi phí logistics",
      fil: "Each order has an additional logistics service fee of Rp540–Rp5,060 (not included automatically); add it to your logistics cost",
      ms: "Setiap pesanan dikenakan yuran perkhidmatan logistik tambahan Rp540–Rp5,060 (tidak termasuk secara automatik); tambahkannya ke kos logistik",
      id: "Setiap pesanan dikenakan biaya layanan logistik tambahan Rp540–Rp5.060 (belum dihitung otomatis); tambahkan ke biaya logistik",
    },
  ],
};

/** 当前语言下的市场显示名 */
export function marketName(code: string, lang: Lang, fallback = code): string {
  return pick(MARKET_NAME[code], lang, fallback);
}

/** 费用行显示名（按 fee.key） */
export function feeLabel(key: string, lang: Lang, fallback = key): string {
  return pick(FEE_LABEL[key], lang, fallback);
}

/** 固定费豁免说明 */
export function feeWaiver(countryCode: string, feeKey: string, lang: Lang, fallback = ""): string {
  return pick(WAIVER[countryCode]?.[feeKey], lang, fallback);
}

/** 佣金范围提示 */
export function commissionRangeNote(countryCode: string, lang: Lang, fallback = ""): string {
  return pick(RANGE_NOTE[countryCode], lang, fallback);
}

/** 国家特别说明列表 */
export function marketNotes(countryCode: string, lang: Lang, fallback: string[] = []): string[] {
  const rows = NOTES[countryCode];
  if (!rows) return fallback;
  return rows.map((row, i) => pick(row, lang, fallback[i] || ""));
}

/** 官方文档链接标题（配置里仍可写中文 label） */
export function officialDocLabel(zhOrKey: string, lang: Lang, fallback = zhOrKey): string {
  const key = DOC_KEY_BY_ZH[zhOrKey] || zhOrKey;
  return pick(DOC_LABEL[key], lang, fallback);
}
