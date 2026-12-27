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
    zh: "普通店约 6.42%–10.70%，手机、电脑、大家电偏低，配件和大部分类目为 10.70%",
    en: "Marketplace about 6.42%–10.70%; phones/PCs/large appliances lower; accessories and most categories 10.70%",
    th: "ร้านทั่วไปประมาณ 6.42%–10.70%; มือถือ/คอมพิวเตอร์/เครื่องใช้ไฟฟ้าขนาดใหญ่ต่ำกว่า; อุปกรณ์เสริมและหมวดส่วนใหญ่ 10.70%",
    vi: "Gian thường khoảng 6.42%–10.70%; điện thoại/máy tính/điện máy lớn thấp hơn; phụ kiện và hầu hết danh mục 10.70%",
    fil: "Marketplace about 6.42%–10.70%; phones/PCs/large appliances lower; accessories and most categories 10.70%",
    ms: "Marketplace kira-kira 6.42%–10.70%; telefon/PC/alatan besar lebih rendah; aksesori dan kebanyakan kategori 10.70%",
    id: "Marketplace sekitar 6.42%–10.70%; ponsel/PC/elektronik besar lebih rendah; aksesoris dan sebagian besar kategori 10.70%",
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
    zh: "普通店约 2.5%–12.2%：电子多在 3%–4%，服饰美妆多在 7%–12.2%（含税）",
    en: "Marketplace about 2.5%–12.2%: electronics often 3%–4%, fashion/beauty 7%–12.2% (tax-inclusive)",
    th: "ร้านทั่วไปประมาณ 2.5%–12.2%: อิเล็กทรอนิกส์มัก 3%–4%, แฟชั่น/บิวตี้ 7%–12.2% (รวมภาษี)",
    vi: "Gian thường khoảng 2.5%–12.2%: điện tử thường 3%–4%, thời trang/làm đẹp 7%–12.2% (đã gồm thuế)",
    fil: "Marketplace about 2.5%–12.2%: electronics often 3%–4%, fashion/beauty 7%–12.2% (tax-inclusive)",
    ms: "Marketplace kira-kira 2.5%–12.2%: elektronik sering 3%–4%, fesyen/kecantikan 7%–12.2% (termasuk cukai)",
    id: "Marketplace sekitar 2.5%–12.2%: elektronik sering 3%–4%, fashion/kecantikan 7%–12.2% (termasuk pajak)",
  },
};

const NOTES: Record<string, L7[]> = {
  TH: [
    {
      zh: "2026-12-01（首批）/ 2027-01-01（二批）至 2027-05-31：泰国本土合规登记的小微卖家强制费用可暂时回到 2026 年初水平（合计约 11.24%–17.66%，电子类除外）；细则以卖家后台为准，本工具仍按现行标准费率估算",
      en: "2026-12-01 (batch 1) / 2027-01-01 (batch 2) to 2027-05-31: eligible registered Thai local SMEs may temporarily return to early-2026 mandatory fee levels (about 11.24%–17.66% combined; electronics excluded). Confirm in Seller Center; this tool still uses current standard rates",
      th: "1 ธ.ค. 2026 (รอบ 1) / 1 ม.ค. 2027 (รอบ 2) ถึง 31 พ.ค. 2027: ผู้ขายรายย่อยในไทยที่ลงทะเบียนถูกต้องอาจได้ค่าธรรมเนียมบังคับกลับสู่ระดับต้นปี 2026 (รวมประมาณ 11.24%–17.66% ไม่รวมอิเล็กทรอนิกส์); ดูรายละเอียดใน Seller Center เครื่องมือนี้ยังใช้อัตรามาตรฐานปัจจุบัน",
      vi: "2026-12-01 (đợt 1) / 2027-01-01 (đợt 2) đến 2027-05-31: SME nội địa Thái Lan đã đăng ký đủ điều kiện có thể tạm quay về mức phí bắt buộc đầu 2026 (tổng khoảng 11.24%–17.66%, trừ điện tử). Xác nhận trên Seller Center; công cụ này vẫn dùng mức chuẩn hiện hành",
      fil: "2026-12-01 (batch 1) / 2027-01-01 (batch 2) to 2027-05-31: eligible registered Thai local SMEs may temporarily return to early-2026 mandatory fee levels (about 11.24%–17.66% combined; electronics excluded). Confirm in Seller Center; this tool still uses current standard rates",
      ms: "2026-12-01 (kumpulan 1) / 2027-01-01 (kumpulan 2) hingga 2027-05-31: PKS tempatan Thailand berdaftar yang layak mungkin sementara kembali ke tahap yuran wajib awal 2026 (kira-kira 11.24%–17.66% digabung; elektronik dikecualikan). Sahkan di Seller Center; alat ini masih menggunakan kadar standard semasa",
      id: "2026-12-01 (gelombang 1) / 2027-01-01 (gelombang 2) hingga 2027-05-31: UMKM lokal Thailand terdaftar yang memenuhi syarat mungkin sementara kembali ke tingkat biaya wajib awal 2026 (total sekitar 11.24%–17.66%; elektronik dikecualikan). Konfirmasi di Seller Center; alat ini masih memakai tarif standar saat ini",
    },
    {
      zh: "2026-07-05 起调整普通店和 Mall 佣金，大部分普通店类目由 8.56% 升至 10.70%",
      en: "From 2026-07-05 marketplace and Mall commissions changed; most marketplace categories rose from 8.56% to 10.70%",
      th: "ตั้งแต่ 2026-07-05 ปรับค่าคอมร้านทั่วไปและ Mall; หมวดร้านทั่วไปส่วนใหญ่ขึ้นจาก 8.56% เป็น 10.70%",
      vi: "Từ 2026-07-05 điều chỉnh hoa hồng gian thường và Mall; hầu hết danh mục gian thường tăng từ 8.56% lên 10.70%",
      fil: "From 2026-07-05 marketplace and Mall commissions changed; most marketplace categories rose from 8.56% to 10.70%",
      ms: "Dari 2026-07-05 komisen marketplace dan Mall diubah; kebanyakan kategori marketplace naik dari 8.56% ke 10.70%",
      id: "Sejak 2026-07-05 komisi marketplace dan Mall diubah; sebagian besar kategori marketplace naik dari 8.56% ke 10.70%",
    },
    {
      zh: "2026-05-06 起电商增长服务费调为 6.96%（电子）/ 8.03%（其他）",
      en: "From 2026-05-06 commerce growth fee is 6.96% (electronics) / 8.03% (other)",
      th: "ตั้งแต่ 2026-05-06 ค่าธรรมเนียมเติบโตอีคอมเมิร์ซเป็น 6.96% (อิเล็กทรอนิกส์) / 8.03% (อื่น)",
      vi: "Từ 2026-05-06 phí tăng trưởng thương mại là 6.96% (điện tử) / 8.03% (khác)",
      fil: "From 2026-05-06 commerce growth fee is 6.96% (electronics) / 8.03% (other)",
      ms: "Dari 2026-05-06 yuran pertumbuhan e-dagang ialah 6.96% (elektronik) / 8.03% (lain)",
      id: "Sejak 2026-05-06 biaya pertumbuhan e-commerce adalah 6.96% (elektronik) / 8.03% (lainnya)",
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
      zh: "部分商品 VAT 有减按 8% 的政策，请按自己的商品核实",
      en: "Some goods may use a reduced 8% VAT; verify for your product",
      th: "สินค้าบางรายการอาจใช้ VAT ลดเหลือ 8%; โปรดตรวจสอบตามสินค้าของคุณ",
      vi: "Một số hàng có thể giảm VAT còn 8%; hãy đối chiếu theo sản phẩm của bạn",
      fil: "Some goods may use a reduced 8% VAT; verify for your product",
      ms: "Sesetengah barang mungkin guna VAT dikurangkan 8%; sahkan untuk produk anda",
      id: "Sebagian barang mungkin memakai PPN turun 8%; verifikasi untuk produk Anda",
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
      zh: "2026-11-01 起卖家增长费对所有订单收取：电子/食品/大家电 1%，其他 1.5%",
      en: "From 2026-11-01 seller growth fee applies to all orders: electronics/food/large appliances 1%, others 1.5%",
      th: "ตั้งแต่ 2026-11-01 ค่าเติบโตผู้ขายคิดกับทุกออเดอร์: อิเล็กทรอนิกส์/อาหาร/เครื่องใช้ไฟฟ้าขนาดใหญ่ 1%, อื่น 1.5%",
      vi: "Từ 2026-11-01 phí tăng trưởng người bán áp mọi đơn: điện tử/thực phẩm/điện máy lớn 1%, khác 1.5%",
      fil: "From 2026-11-01 seller growth fee applies to all orders: electronics/food/large appliances 1%, others 1.5%",
      ms: "Dari 2026-11-01 yuran pertumbuhan penjual dikenakan pada semua pesanan: elektronik/makanan/alatan besar 1%, lain 1.5%",
      id: "Sejak 2026-11-01 biaya pertumbuhan penjual berlaku untuk semua pesanan: elektronik/makanan/elektronik besar 1%, lainnya 1.5%",
    },
    {
      zh: "交易手续费 2.24%，计算基数是否加回平台补贴暂未核实，按旧规则计算",
      en: "Transaction fee 2.24%; whether the base adds back platform subsidy is unverified—tool uses the older rule",
      th: "ค่าธรรมเนียมธุรกรรม 2.24%; ยังไม่ยืนยันว่าฐานคำนวณบวกเงินสนับสนุนแพลตฟอร์มหรือไม่—เครื่องมือใช้กฎเดิม",
      vi: "Phí giao dịch 2.24%; chưa xác minh cơ sở có cộng lại trợ giá nền tảng—công cụ dùng quy tắc cũ",
      fil: "Transaction fee 2.24%; whether the base adds back platform subsidy is unverified—tool uses the older rule",
      ms: "Yuran transaksi 2.24%; sama ada asas menambah semula subsidi platform belum disahkan—alat guna peraturan lama",
      id: "Biaya transaksi 2.24%; apakah basis menambahkan subsidi platform belum diverifikasi—alat memakai aturan lama",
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
      zh: "2026-12-28 起启用新类目佣金表：多数类目及默认升至 11.99% / BXP 8.72%（原 9.81% / 7.085%），部分电子/厨电封顶 S$50",
      en: "From 2026-12-28 new category commission table applies: most categories & default rise to 11.99% / BXP 8.72% (was 9.81% / 7.085%); some electronics/appliances cap at S$50",
      th: "ตั้งแต่ 2026-12-28 ใช้ตารางค่าคอมใหม่ตามหมวด: หมวดส่วนใหญ่และค่าเริ่มต้นขึ้นเป็น 11.99% / BXP 8.72% (เดิม 9.81% / 7.085%); อิเล็กทรอนิกส์/เครื่องใช้ไฟฟ้าบางหมวดเพดาน S$50",
      vi: "Từ 2026-12-28 áp bảng hoa hồng mới theo danh mục: đa số & mặc định tăng lên 11.99% / BXP 8.72% (trước đây 9.81% / 7.085%); một số điện tử/gia dụng trần S$50",
      fil: "From 2026-12-28 new category commission table applies: most categories & default rise to 11.99% / BXP 8.72% (was 9.81% / 7.085%); some electronics/appliances cap at S$50",
      ms: "Dari 2026-12-28 jadual komisen kategori baharu berkuat kuasa: kebanyakan & lalai naik ke 11.99% / BXP 8.72% (dahulu 9.81% / 7.085%); sesetengah elektronik/perkakas had S$50",
      id: "Sejak 2026-12-28 tabel komisi kategori baru berlaku: sebagian besar & default naik ke 11.99% / BXP 8.72% (sebelumnya 9.81% / 7.085%); sebagian elektronik/peralatan rumah tangga capped S$50",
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
      zh: "印尼费率结构复杂，请务必对照卖家后台类目表填写佣金",
      en: "Indonesia fee structure is complex—always match commission to your Seller Center category table",
      th: "โครงสร้างค่าธรรมเนียมอินโดนีเซียซับซ้อน—ควรตั้งค่าคอมตามตารางหมวดใน Seller Center",
      vi: "Cơ cấu phí Indonesia phức tạp—hãy điền hoa hồng theo bảng danh mục Seller Center",
      fil: "Indonesia fee structure is complex—always match commission to your Seller Center category table",
      ms: "Struktur yuran Indonesia kompleks—sentiasa padankan komisen dengan jadual kategori Seller Center",
      id: "Struktur biaya Indonesia rumit—selalu cocokkan komisi dengan tabel kategori Seller Center",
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
