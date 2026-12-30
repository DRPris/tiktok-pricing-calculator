/**
 * 东南亚 TikTok Shop 2026 年 12 月费率变化文章
 *
 * 作用：保存中英文正文，以及各国官方文档和附件链接。
 * 使用方法：blogPosts.ts 导入 FEE_CHANGES_DECEMBER_2026，并放在文章列表首位。
 * 更新时：同步核对正文数字、官方链接和 updatedAt。
 */
import type { BlogPost } from "./blogPosts";

export const FEE_CHANGES_DECEMBER_2026: BlogPost = {
  "slug": "southeast-asia-tiktok-shop-fee-changes-december-2026",
  "tool": "multi",
  "updatedAt": "2026-12-27",
  "title": {
    "zh": "东南亚 TikTok Shop 2026 年 12 月费率变化汇总（附官方文档）",
    "en": "Southeast Asia TikTok Shop fee changes: December 2026, with official documents"
  },
  "description": {
    "zh": "汇总新加坡、印尼、泰国、越南、菲律宾和马来西亚的最新佣金、退货运费与税费变化，附官方文档和费率表。",
    "en": "The latest commission, return shipping and tax changes in Singapore, Indonesia, Thailand, Vietnam, the Philippines and Malaysia, with official documents and rate tables."
  },
  "blocks": [
    {
      "type": "p",
      "text": {
        "zh": "本文整理东南亚 TikTok Shop 在 2026 年底至 2027 年初影响卖家定价的费用和税费变化，并附上各国官方文档。新加坡将于 2026 年 12 月 28 日启用新佣金表，越南的部分增值税优惠将于 2026 年 12 月 31 日结束，建议卖家提前重新核算价格。",
        "en": "This article summarizes the TikTok Shop fee and tax changes affecting sellers in Southeast Asia from late 2026 into early 2027, with official documents for each market. Singapore starts a new commission table on 28 December 2026, and Vietnam's reduced VAT rate for many goods ends on 31 December 2026. Sellers should recalculate their prices in advance."
      }
    },
    {
      "type": "ul",
      "items": [
        {
          "zh": "2026-12-28 新加坡：多数类目佣金上调，新表按类目分档。",
          "en": "28 Dec 2026, Singapore: commission rises for most categories under a new category-based table."
        },
        {
          "zh": "2026-12-22 印尼：据行业报道，平台通过邮件通知调整平台佣金、动态佣金和佣金折扣。",
          "en": "22 Dec 2026, Indonesia: industry reports say the platform emailed sellers about changes to platform commission, dynamic commission and commission discounts."
        },
        {
          "zh": "2026-12-07 越南：买家原因退货的退货运费开始由卖家承担全部或部分。",
          "en": "7 Dec 2026, Vietnam: sellers begin bearing all or part of return shipping for buyer-fault returns."
        },
        {
          "zh": "2026-12-01 至 2027-05-31 泰国：符合条件的本土中小卖家享受临时降费。",
          "en": "1 Dec 2026 to 31 May 2027, Thailand: eligible local small and medium sellers receive a temporary fee reduction."
        },
        {
          "zh": "2027-01-01 越南：原先适用 8% 增值税的多数商品恢复为 10%。",
          "en": "1 Jan 2027, Vietnam: most goods previously taxed at 8% VAT return to 10%."
        }
      ]
    },
    {
      "type": "h2",
      "text": {
        "zh": "新加坡：2026 年 12 月 28 日起调整平台佣金",
        "en": "Singapore: platform commission changes on 28 December 2026"
      }
    },
    {
      "type": "p",
      "text": {
        "zh": "从新加坡时间 2026 年 12 月 28 日 00:00（GMT+8）起，新加坡启用新的类目佣金表。此前自 2026 年 9 月 1 日起，普通店多数类目统一为标准 9.81%、BXP 卖家 7.085%。以下费率均为含税费率。",
        "en": "Singapore starts a new category commission table at 00:00 on 28 December 2026, Singapore time (GMT+8). Since 1 September 2026, most Marketplace categories had a uniform rate of 9.81% for standard sellers and 7.085% for BXP sellers. The rates below include tax."
      }
    },
    {
      "type": "ul",
      "items": [
        {
          "zh": "多数类目，以及费率表未列出的类目：标准卖家 11.99%，BXP 卖家 8.72%。",
          "en": "Most categories, and categories not listed in the table: 11.99% for standard sellers and 8.72% for BXP sellers."
        },
        {
          "zh": "部分类目费率更低。例如，官方示例中的婴儿奶粉，标准佣金为 7.63%，BXP 佣金为 4.36%。",
          "en": "Some categories have lower rates. For example, TikTok's official examples show infant milk at 7.63% standard commission and 4.36% BXP commission."
        },
        {
          "zh": "封顶金额也有变化：部分电子产品和家电每件封顶 S$50（此前部分电子类为 S$30），家具部分类目为 S$30，黄金饰品部分类目为 S$60。",
          "en": "Caps also change: some electronics and household appliances are capped at S$50 per item (previously S$30 for some electronics), some furniture at S$30, and some gold jewellery at S$60."
        },
        {
          "zh": "交易手续费仍为 3.27%。BXP 卖家如因不符合计划条件而被暂停资格，将按标准佣金收费，不再另收 BXP 服务费。",
          "en": "The transaction fee remains 3.27%. BXP sellers suspended for not meeting programme criteria pay the standard commission and no additional BXP service fee."
        }
      ]
    },
    {
      "type": "p",
      "text": {
        "zh": "举例：一件适用新默认费率的商品，商家折扣后售价为 S$100。标准佣金从 S$9.81 增加到 S$11.99，每件多付 S$2.18；BXP 佣金从 S$7.085 增加到 S$8.72，每件多付约 S$1.64，另计 BXP 服务费。",
        "en": "Example: for an item subject to the new default rate, priced at S$100 after seller discount, standard commission rises from S$9.81 to S$11.99, an increase of S$2.18 per item. BXP commission rises from S$7.085 to S$8.72, about S$1.64 more per item, before the separate BXP service fee."
      }
    },
    {
      "type": "note",
      "text": {
        "zh": "本站计算器已提前使用 2026 年 12 月 28 日的新默认费率。如果你的商品属于其他费率档，请按官方费率表手动修改佣金率。计算器对新加坡电子类自动应用每件 S$50 的平台佣金封顶；家具、黄金饰品等其他类目的封顶尚未自动应用。",
        "en": "This calculator already uses the new default rates for 28 December 2026. If your product falls into a different tier, enter the commission rate from the official table. The calculator automatically caps Singapore electronics platform commission at S$50 per item. Caps for other categories, such as furniture and gold jewellery, are not yet applied automatically."
      }
    },
    {
      "type": "links",
      "items": [
        {
          "label": {
            "zh": "官方文档：TikTok Shop 新加坡平台佣金说明",
            "en": "Official: TikTok Shop Singapore Platform Commission Fee"
          },
          "url": "https://seller-sg.tiktok.com/university/essay?knowledge_id=2161524467910401&lang=en"
        },
        {
          "label": {
            "zh": "官方附件：2026 年 12 月 28 日起的新加坡佣金表（PDF）",
            "en": "Official attachment: Singapore commission rates from 28 December 2026 (PDF)"
          },
          "url": "/docs/fees-2026-12/singapore-commission-2026-12-28.pdf",
          "download": true
        },
        {
          "label": {
            "zh": "官方附件：2026 年 9 月 1 日起的新加坡佣金表，供对比（PDF）",
            "en": "Official attachment: Singapore commission rates from 1 September 2026, for comparison (PDF)"
          },
          "url": "/docs/fees-2026-12/singapore-commission-2026-09-01.pdf",
          "download": true
        },
        {
          "label": {
            "zh": "官方文档：TikTok Shop 新加坡交易手续费",
            "en": "Official: TikTok Shop Singapore Transaction Fee"
          },
          "url": "https://seller-sg.tiktok.com/university/essay?knowledge_id=780268081530625&lang=en"
        }
      ]
    },
    {
      "type": "h2",
      "text": {
        "zh": "印尼：动态佣金封顶下调，12 月再次调整佣金",
        "en": "Indonesia: lower dynamic commission cap and another December adjustment"
      }
    },
    {
      "type": "ul",
      "items": [
        {
          "zh": "2026 年 9 月 16 日起，动态佣金每件封顶为 Rp60,000。官方动态佣金页面列出的费率为 3%–8%，按类目区分：手机和电子产品 3%，多数服饰类目为 8%。",
          "en": "From 16 September 2026, dynamic commission is capped at Rp60,000 per item. The official dynamic commission page lists category rates of 3%–8%: 3% for phones and electronics, and 8% for many clothing categories."
        },
        {
          "zh": "例如，一件适用 8% 动态佣金的商品售价 Rp2,000,000，按比例计算为 Rp160,000，实际按封顶收取 Rp60,000。已送达后退货或退款的订单，动态佣金不予退还。",
          "en": "For example, an item priced at Rp2,000,000 with an 8% dynamic commission would incur Rp160,000 by percentage, but the capped charge is Rp60,000. Dynamic commission is not refunded if an order is returned or refunded after delivery."
        },
        {
          "zh": "据行业报道，TikTok Shop 与 Tokopedia 通过邮件通知卖家，自 2026 年 12 月 22 日起调整平台佣金、动态佣金和平台佣金折扣。截至 2026 年 12 月 27 日，下面列出的公开官方页面仍显示调整前的费率说明，我们也未找到公开的 12 月 22 日官方新费率表。",
          "en": "Industry reports say TikTok Shop and Tokopedia emailed sellers that platform commission, dynamic commission and platform commission discounts would change from 22 December 2026. As of 27 December 2026, the public official pages below still describe the earlier rates, and we have not found a public official rate table for 22 December."
        }
      ]
    },
    {
      "type": "note",
      "text": {
        "zh": "本站计算器已应用 Rp60,000 的动态佣金封顶。印尼默认平台佣金按公开费率表设置为电子类（手机配件）10%、其他类目（服饰美妆）9.25%。请在卖家中心查看自己商品的实际费率，并在计算器中手动修改佣金率。",
        "en": "This calculator applies the Rp60,000 dynamic commission cap. Based on the public rate table, Indonesia's default platform commission is 10% for electronics (phone accessories) and 9.25% for other categories (fashion and beauty). Check your product's actual rate in Seller Center and enter that commission rate in the calculator."
      }
    },
    {
      "type": "links",
      "items": [
        {
          "label": {
            "zh": "官方文档：印尼 TikTok Shop 与 Tokopedia 动态佣金",
            "en": "Official: Indonesia TikTok Shop and Tokopedia Dynamic Commission Fee"
          },
          "url": "https://seller-id.tokopedia.com/university/essay?knowledge_id=6385751723132688&lang=en"
        },
        {
          "label": {
            "zh": "官方文档：印尼平台佣金",
            "en": "Official: Indonesia Platform Commission Fee"
          },
          "url": "https://seller-id.tokopedia.com/university/essay?knowledge_id=5411650459305729&lang=en"
        },
        {
          "label": {
            "zh": "官方附件：2026 年 5 月 18 日起的印尼平台佣金及减免表（PDF）",
            "en": "Official attachment: Indonesia platform commission and savings from 18 May 2026 (PDF)"
          },
          "url": "/docs/fees-2026-12/indonesia-platform-commission-2026-05-18.pdf",
          "download": true
        },
        {
          "label": {
            "zh": "官方附件：印尼官方费用估算表（XLSX）",
            "en": "Official attachment: Indonesia official fee estimate calculator (XLSX)"
          },
          "url": "/docs/fees-2026-12/indonesia-fee-calculator.xlsx",
          "download": true
        },
        {
          "label": {
            "zh": "官方文档：印尼卖家费用总览",
            "en": "Official: Indonesia Introduction to Seller Fees"
          },
          "url": "https://seller-id.tokopedia.com/university/essay?knowledge_id=7753828090824449&lang=en"
        }
      ]
    },
    {
      "type": "h2",
      "text": {
        "zh": "泰国：中小卖家临时降费至 2027 年 5 月 31 日",
        "en": "Thailand: temporary fee reduction for small sellers until 31 May 2027"
      }
    },
    {
      "type": "p",
      "text": {
        "zh": "泰国政府宣布，TikTok Shop 等平台从 2026 年 12 月 1 日至 2027 年 5 月 31 日，对符合条件的中小卖家临时恢复 2026 年 1 月 1 日的强制费用水平。TikTok Shop 的强制费用合计从 13.38%–21.94% 降至 11.24%–17.66%。",
        "en": "The Thai government announced that platforms including TikTok Shop would temporarily restore mandatory fees to their 1 January 2026 levels for eligible small and medium sellers, from 1 December 2026 to 31 May 2027. TikTok Shop's combined mandatory fees fall from 13.38%–21.94% to 11.24%–17.66%."
      }
    },
    {
      "type": "ul",
      "items": [
        {
          "zh": "适用对象：已登记的泰国经营者。个人年销售额不超过 180 万泰铢，法人不超过 350 万泰铢，并需通过资格审核。",
          "en": "Eligibility: registered Thai businesses. Annual sales must not exceed 1.8 million baht for individuals or 3.5 million baht for companies, and sellers must pass the eligibility check."
        },
        {
          "zh": "电子类商品不适用这项优惠，具体适用商品请在卖家中心确认。",
          "en": "Electronics are excluded; confirm eligible products in Seller Center."
        },
        {
          "zh": "11.24%–17.66% 是多项强制费用的合计，不能直接填进计算器的「佣金率」。广告和推广等可选服务不在降费范围内。",
          "en": "The 11.24%–17.66% range combines several mandatory fees and should not be entered directly as the calculator's commission rate. Optional services such as advertising and promotion are excluded."
        }
      ]
    },
    {
      "type": "note",
      "text": {
        "zh": "本站计算器默认仍按泰国标准费率估算。如果你的店铺已获准享受优惠，请按卖家后台显示的实际费率调整，并在 2027 年 5 月 31 日优惠结束前重新检查价格。",
        "en": "This calculator still uses Thailand's standard rates by default. If your shop has been approved for the reduction, adjust the calculation to the actual rates shown in Seller Center, and review your prices before the reduction ends on 31 May 2027."
      }
    },
    {
      "type": "links",
      "items": [
        {
          "label": {
            "zh": "官方公告：泰国政府关于三大电商平台为中小卖家降费的说明",
            "en": "Official announcement: Thai government on fee reductions by three e-commerce platforms"
          },
          "url": "https://www.thaigov.go.th/th/news/170624"
        },
        {
          "label": {
            "zh": "官方公告：泰国国内贸易厅 18/2570 号降费条件说明",
            "en": "Official announcement: Thai Department of Internal Trade notice 18/2570 on eligibility"
          },
          "url": "https://www.dit.go.th/th/news/press-releases/2570/%E0%B8%82-%E0%B8%B2%E0%B8%A7%E0%B9%80%E0%B8%A5%E0%B8%82%E0%B8%97-182570-%E0%B8%81%E0%B8%A3%E0%B8%A1%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%84-%E0%B8%B2%E0%B8%A0%E0%B8%B2%E0%B8%A2%E0%B9%83%E0%B8%99-%E0%B8%8A%E0%B8%A7%E0%B8%99%E0%B8%A3-%E0%B8%B2%E0%B8%99%E0%B8%84-%E0%B8%B2%E0%B8%AD%E0%B8%AD%E0%B8%99%E0%B9%84%E0%B8%A5%E0%B8%99-%E0%B9%80%E0%B8%8A-%E0%B8%81%E0%B8%84-%E0%B8%93%E0%B8%AA%E0%B8%A1%E0%B8%9A-%E0%B8%95-%E0%B9%80%E0%B8%95%E0%B8%A3-%E0%B8%A2%E0%B8%A1%E0%B8%A5%E0%B8%87%E0%B8%97%E0%B8%B0%E0%B9%80%E0%B8%9A-%E0%B8%A2%E0%B8%99%E0%B8%A3-%E0%B8%9A%E0%B8%AA-%E0%B8%97%E0%B8%98-%E0%B8%A5%E0%B8%94%E0%B8%84-%E0%B8%B2-gp-%E0%B9%80%E0%B8%A3-%E0%B8%A1-1-%E0%B8%9E%E0%B8%A2-%E0%B8%99-2-%E0%B8%9E%E0%B8%A4%E0%B8%A8%E0%B8%88-%E0%B8%81%E0%B8%B2%E0%B8%A2%E0%B8%99-2569/"
        },
        {
          "label": {
            "zh": "官方文档：TikTok Shop 泰国费用总览",
            "en": "Official: TikTok Shop Thailand Introduction to Seller Fees"
          },
          "url": "https://seller-th.tiktok.com/university/essay?knowledge_id=3233897186412289&lang=en"
        }
      ]
    },
    {
      "type": "h2",
      "text": {
        "zh": "越南：退货运费改由卖家承担，2027 年增值税恢复",
        "en": "Vietnam: sellers bear return shipping, and VAT returns to 10% in 2027"
      }
    },
    {
      "type": "ul",
      "items": [
        {
          "zh": "2026 年 12 月 7 日起，符合条件的买家原因退货（买家改变主意、商品过大或过小、选错尺码），普通店等非 Mall 卖家承担 100% 退货运费；Mall 店承担 50%，其余 50% 由 TikTok Shop 补贴。",
          "en": "From 7 December 2026, for eligible buyer-fault returns (change of mind, item too big or too small, or wrong size), non-Mall sellers bear 100% of return shipping. Mall sellers bear 50%, and TikTok Shop subsidises the other 50%."
        },
        {
          "zh": "例如，一次退货的退货运费为 30,000 越南盾，普通店承担 30,000 越南盾，Mall 店承担 15,000 越南盾。",
          "en": "For example, if return shipping costs 30,000 dong, a Marketplace seller pays 30,000 dong and a Mall seller pays 15,000 dong."
        },
        {
          "zh": "越南财政部确认，部分商品和服务的增值税减免政策不延续。原先适用 8% 的商品，自 2027 年 1 月 1 日起恢复为 10%。",
          "en": "Vietnam's Ministry of Finance confirmed that the VAT reduction for certain goods and services will not be extended. Goods previously taxed at 8% return to 10% from 1 January 2027."
        }
      ]
    },
    {
      "type": "note",
      "text": {
        "zh": "本站计算器的越南增值税默认值为 10%。计算器不会单独计算越南退货运费，建议把预计的平均退货运费计入物流成本。",
        "en": "This calculator uses 10% as Vietnam's default VAT rate. It does not calculate Vietnam return shipping separately, so add your expected average return shipping cost to logistics cost."
      }
    },
    {
      "type": "links",
      "items": [
        {
          "label": {
            "zh": "官方文档：TikTok Shop 越南取消订单、退货和退款政策",
            "en": "Official: TikTok Shop Vietnam cancellation, return and refund policy"
          },
          "url": "https://seller-vn.tiktok.com/university/essay?knowledge_id=6837773789234946&lang=en"
        },
        {
          "label": {
            "zh": "官方文档：TikTok Shop 越南卖家费用总览",
            "en": "Official: TikTok Shop Vietnam Introduction to Seller Fees"
          },
          "url": "https://seller-vn.tiktok.com/university/essay?knowledge_id=8858869405370113&lang=en"
        },
        {
          "label": {
            "zh": "官方公告：越南政府门户网站关于 2027 年增值税恢复 10% 的说明",
            "en": "Official announcement: Vietnam Government Portal on the return to 10% VAT in 2027"
          },
          "url": "https://baochinhphu.vn/tu-1-1-2027-nhieu-hang-hoa-dich-vu-nao-tro-lai-thue-vat-10-102261226152655634.htm"
        }
      ]
    },
    {
      "type": "h2",
      "text": {
        "zh": "菲律宾：交易手续费基数和生活类卖家增长费调整",
        "en": "Philippines: changes to the transaction fee base and lifestyle growth fee"
      }
    },
    {
      "type": "ul",
      "items": [
        {
          "zh": "2026 年 7 月 23 日起，交易手续费仍为 2.24%，计算方式改为：（商家折扣后价格 + 买家支付的运费）× 2.24%。平台补贴不再减少计费基数。此前按买家实付金额扣除退款后计算。",
          "en": "From 23 July 2026, the transaction fee remains 2.24%, calculated as (price after seller discount + customer-paid shipping) × 2.24%. Platform subsidies no longer reduce the base. Previously, the fee was based on customer payment minus refunds."
        },
        {
          "zh": "官方示例：商品原价 ₱1,000，商家折扣 ₱50，平台补贴 ₱50，买家支付运费 ₱60。交易手续费 =（₱950 + ₱60）× 2.24% = ₱22.62。",
          "en": "Official example: an item costs ₱1,000, with a ₱50 seller discount, a ₱50 platform subsidy and ₱60 shipping paid by the buyer. Transaction fee = (₱950 + ₱60) × 2.24% = ₱22.62."
        },
        {
          "zh": "2026 年 11 月 1 日起，生活类商品（大家电除外）的卖家增长费升至 1.5%。电子、食品和大家电为 1%；美妆、服饰、母婴和健康类为 1.5%。",
          "en": "From 1 November 2026, the seller growth fee for lifestyle products, excluding large appliances, increased to 1.5%. Electronics, grocery and large appliances are 1%; beauty, fashion, mom and baby, and health products are 1.5%."
        }
      ]
    },
    {
      "type": "note",
      "text": {
        "zh": "本站计算器计算菲律宾交易手续费时，已按商家折扣后价格计算，不再扣除平台补贴。如有买家支付的运费，请在主计算器的高级设置中填写。",
        "en": "This calculator now calculates the Philippines transaction fee on the price after seller discount, without deducting platform subsidies. If the buyer pays shipping, enter that amount in the advanced settings of the main calculator."
      }
    },
    {
      "type": "links",
      "items": [
        {
          "label": {
            "zh": "官方文档：TikTok Shop 菲律宾交易手续费",
            "en": "Official: TikTok Shop Philippines Transaction Fee"
          },
          "url": "https://seller-ph.tiktok.com/university/essay?knowledge_id=3161439284496130&lang=en"
        },
        {
          "label": {
            "zh": "官方文档：TikTok Shop 菲律宾卖家增长费",
            "en": "Official: TikTok Shop Philippines Seller Growth Fee"
          },
          "url": "https://seller-ph.tiktok.com/university/essay?knowledge_id=7913173433534224&lang=en"
        }
      ]
    },
    {
      "type": "h2",
      "text": {
        "zh": "马来西亚：继续使用 2026 年 10 月 31 日起的佣金表",
        "en": "Malaysia: commission table from 31 October 2026 remains in use"
      }
    },
    {
      "type": "p",
      "text": {
        "zh": "马来西亚自 2026 年 10 月 31 日起调整普通店和 Mall 店佣金，此前下单的订单适用旧费率。普通店手机配件佣金为非 BXP 12.96%、BXP 10.26%；服饰配件为非 BXP 15.99%、BXP 13.50%。本站计算器已使用这些默认值。交易手续费为 3.78%，TikTok PayLater 订单自 2026 年 10 月 16 日起为 4.86%。",
        "en": "Malaysia revised Marketplace and Mall commission from 31 October 2026; orders placed earlier follow the previous rates. For Marketplace mobile phone accessories, commission is 12.96% for non-BXP and 10.26% for BXP sellers. For clothes accessories, it is 15.99% for non-BXP and 13.50% for BXP sellers. This calculator uses these defaults. The transaction fee is 3.78%, and 4.86% for TikTok PayLater orders from 16 October 2026."
      }
    },
    {
      "type": "links",
      "items": [
        {
          "label": {
            "zh": "官方文档：TikTok Shop 马来西亚佣金与卖家费用计算（含完整类目表）",
            "en": "Official: TikTok Shop Malaysia commission and seller fee calculations (full category table)"
          },
          "url": "https://seller-my.tiktok.com/university/essay?knowledge_id=6907739532281602&lang=en"
        },
        {
          "label": {
            "zh": "官方文档：TikTok Shop 马来西亚交易手续费",
            "en": "Official: TikTok Shop Malaysia Transaction Fee"
          },
          "url": "https://seller-my.tiktok.com/university/essay?knowledge_id=7753792938985218&lang=en"
        }
      ]
    },
    {
      "type": "h2",
      "text": {
        "zh": "调整价格前的检查步骤",
        "en": "Checks to make before changing your prices"
      }
    },
    {
      "type": "ul",
      "items": [
        {
          "zh": "打开对应国家的官方文档，按商品的具体类目和店铺类型确认佣金率及封顶。",
          "en": "Open the official document for your market and confirm the commission rate and cap for your specific category and shop type."
        },
        {
          "zh": "在计算器中填入实际佣金率、达人佣金、广告费和退货率，重新计算建议售价。",
          "en": "Enter your actual commission, creator commission, advertising cost and return rate in the calculator to recalculate the suggested price."
        },
        {
          "zh": "已经在售的商品，用「倒推利润」检查现价；准备投广告的商品，重新计算保本 ROAS。",
          "en": "For listed products, use Reverse profit to check the current price. For products you plan to advertise, recalculate break-even ROAS."
        }
      ]
    },
    {
      "type": "note",
      "text": {
        "zh": "本文于 2026 年 12 月 27 日核对。官方政策可能继续调整，实际扣费以 TikTok Shop 卖家中心的结算明细为准。",
        "en": "This article was checked on 27 December 2026. Official policies may change further; actual charges are those shown in your TikTok Shop Seller Center settlement details."
      }
    }
  ]
};
