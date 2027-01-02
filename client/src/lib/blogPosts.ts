/**
 * 旧站博客（8 篇）
 *
 * 作用：按 GA4 里出现过的网址恢复博客。原文页面已经取不回，
 * 正文用 countryConfig.ts 里 2026-10-28 的费率重写，避免编一套已经过期的数字。
 *
 * 列表顺序按 2026-06-01 至 2026-09-23 的浏览量，从高到低。
 * 非中文语言读英文版（旧站这几篇本身就是英文网址）。
 */
import type { Lang } from "./siteMap";
import { FEE_CHANGES_DECEMBER_2026 } from "./feeChangesDecember2026";

/** 一段中文 + 一段英文。其他语言回退到英文。 */
export type Localized = { zh: string; en: string };

export type BlogBlock =
  | { type: "h2"; text: Localized }
  | { type: "p"; text: Localized }
  | { type: "ul"; items: Localized[] }
  | { type: "note"; text: Localized }
  | { type: "links"; items: { label: Localized; url: string; download?: boolean }[] };

/** 文末按钮跳到哪个工具页 */
export type BlogTool = "sea" | "roi" | "reverse" | "multi" | "th" | "ph";

export type BlogPost = {
  slug: string;
  title: Localized;
  description: Localized;
  tool: BlogTool;
  /** 新文章的核对日期；旧文章未填写时沿用原有提示 */
  updatedAt?: string;
  blocks: BlogBlock[];
};

export const BLOG_SLUGS = [
  "southeast-asia-tiktok-shop-fee-changes-december-2026",
  "thailand-fee-change-april-2026",
  "how-to-set-tiktok-shop-selling-price",
  "marketplace-vs-mall-philippines",
  "break-even-roas-for-beginner-sellers",
  "restricted-products-guide-2026",
  "crystal-silver-open-sale-2026",
  "global-market-fees-2026",
  "tiktok-shop-66-sale-guide",
] as const;

export type BlogSlug = (typeof BLOG_SLUGS)[number];

/**
 * 按当前语言取文案
 * @param lang 页面语言，例如 "zh"
 * @param text { zh, en }
 * @returns 中文页返回 zh，其余返回 en
 */
export function pickLocalized(lang: Lang, text: Localized): string {
  return lang === "zh" ? text.zh : text.en;
}

export function isBlogSlug(value: string): value is BlogSlug {
  return (BLOG_SLUGS as readonly string[]).includes(value);
}

const POSTS: BlogPost[] = [
  FEE_CHANGES_DECEMBER_2026,
  {
    slug: "thailand-fee-change-april-2026",
    tool: "th",
    title: {
      zh: "泰国 TikTok Shop：2026 年 4 月那次调价，现在该用哪套数字",
      en: "Thailand TikTok Shop: what the April 2026 fee change means now",
    },
    description: {
      zh: "旧链接写的是 4 月。当时真正改的是交易手续费基数；5 月和 7 月又改了增长服务费和佣金。这里用 10 月核对过的数字。",
      en: "The old URL is about April. The change already in force then was the transaction-fee base. May and July changed more. Use the October figures below.",
    },
    blocks: [
      {
        type: "p",
        text: {
          zh: "这篇是旧站浏览最多的博客。网址写着 2026 年 4 月，但原文已经取不回来。能对上的事实是：到 4 月为止，泰国已经生效的调整，是 3 月 21 日起交易手续费的计算基数把平台补贴加回去，费率本身仍是 3.21%。如果你还拿 4 月之前的记忆定价，售价会偏低。",
          en: "This was the most-read post on the old site. The URL says April 2026, and the original text is gone. What was already in force by April: from 21 March 2026 the transaction fee still charges 3.21%, but the base adds platform subsidies back in. Pricing from a pre-April memory comes out too low.",
        },
      },
      {
        type: "h2",
        text: { zh: "4 月之后又改了两轮", en: "Two more rounds after April" },
      },
      {
        type: "ul",
        items: [
          {
            zh: "2026-05-06 起，电商增长服务费改为电子类 6.96%、其他类 8.03%，每件仍封顶 199 泰铢。",
            en: "From 6 May 2026 the commerce growth fee is 6.96% on electronics and 8.03% on other categories, still capped at 199 baht per item.",
          },
          {
            zh: "2026-07-05 起，普通店大部分类目佣金升到 10.70%（手机、电脑、大家电仍偏低，大约 6.42%–8.56%）。",
            en: "From 5 July 2026 most Marketplace categories pay 10.70% commission. Phones, computers and large appliances stay lower, about 6.42%–8.56%.",
          },
        ],
      },
      {
        type: "h2",
        text: { zh: "现在算一单泰国订单，默认要加这些", en: "What a Thailand order includes by default now" },
      },
      {
        type: "ul",
        items: [
          {
            zh: "佣金：电子和其他类目默认都按 10.70%。成人服装、鞋、箱包和多数服饰配件为 11.77%；如果你的类目费率不同，请在计算器里修改。",
            en: "Commission: both electronics and other categories default to 10.70%. Adult clothing, shoes, bags and most fashion accessories pay 11.77%. If your category has a different rate, change it in the calculator.",
          },
          {
            zh: "交易手续费 3.21%，基数含平台补贴。",
            en: "Transaction fee 3.21%, and the base includes platform subsidies.",
          },
          {
            zh: "电商增长服务费：电子 6.96%，其他 8.03%，每件最多 199 泰铢。近 30 天 GMV 低于 10,000 泰铢的泰国本土普通店，降为 6.42% / 7.49%。",
            en: "Commerce growth fee: 6.96% electronics, 8.03% other, max 199 baht per item. Thai local marketplace shops under 10,000 baht GMV in 30 days pay 6.42% / 7.49%.",
          },
          {
            zh: "平台基础设施费每单 1.07 泰铢。过去 30 天订单量在 1–100 单可以免。",
            en: "Platform infrastructure fee: 1.07 baht per order. Waived when the last 30 days had 1–100 orders.",
          },
          {
            zh: "入驻前 30 天免电商增长服务费。2026-07-16 之后入驻的，这笔减免上限 1,000 泰铢。",
            en: "The first 30 days after onboarding waive the commerce growth fee. Shops onboarded after 16 July 2026 have a 1,000 baht cap on that waiver.",
          },
          {
            zh: "GMV Max 广告花费超过营收 3% 的普通店，佣金可减 1.07 个百分点。黄金、白银、铂金不计入这笔营收。",
            en: "Marketplace shops whose GMV Max spend exceeds 3% of revenue can take 1.07 percentage points off commission. Gold, silver and platinum are left out of that revenue figure.",
          },
        ],
      },
      {
        type: "note",
        text: {
          zh: "预售另收 2.14%，计算器没加进去。Mall 店佣金和普通店不是同一张表，页面上的默认值是普通店。",
          en: "Pre-order items add another 2.14%, which the calculator does not include. Mall commission is a different table. The default on the Thailand page is Marketplace.",
        },
      },
    ],
  },
  {
    slug: "how-to-set-tiktok-shop-selling-price",
    tool: "sea",
    title: {
      zh: "怎么给 TikTok Shop 定售价",
      en: "How to set a TikTok Shop selling price",
    },
    description: {
      zh: "先写成本和目标利润，再让费率反推售价。先拍一个整数价，常常把佣金、增长费和退货算漏。",
      en: "Write the cost and the margin you want, then let the fees push the price up. A round number chosen first usually forgets commission, growth fees and returns.",
    },
    blocks: [
      {
        type: "p",
        text: {
          zh: "旧站第二篇高流量文章就是这篇。定售价不要从「别的卖家卖多少」开始，从你自己的成本和你要留下的利润开始。六个市场的费率不一样，同一个货在泰国和马来西亚不是同一个价。",
          en: "This was the second most-read post. Don't start from what another seller charges. Start from your cost and the profit you need to keep. The six markets do not share one rate card, so the same product is not the same price in Thailand and Malaysia.",
        },
      },
      {
        type: "h2",
        text: { zh: "按这个顺序填", en: "Fill the form in this order" },
      },
      {
        type: "ul",
        items: [
          {
            zh: "采购成本和头程物流用人民币。计算器会按该国汇率换成当地货币。",
            en: "Enter purchase cost and inbound logistics in CNY. The calculator converts them with that market's rate.",
          },
          {
            zh: "类目先选「电子产品」或「其他品类」。这只是两档默认佣金，不是平台的完整类目树。你的真实类目不在这两档里，就改「佣金率」。",
            en: "Category is only two default buckets, electronics or other. It is not the full platform tree. If your real category is neither, type the commission percent yourself.",
          },
          {
            zh: "目标利润率是按成本算的。填 30，表示希望利润大约是采购加物流的 30%，不是售价的 30%。",
            en: "Target margin is on cost. 30 means profit of about 30% of purchase plus logistics, not 30% of the selling price.",
          },
          {
            zh: "达人佣金、广告占比、退货率在高级设置里。不填的话，算出来的价只能覆盖平台费，覆盖不了达人和退货。",
            en: "Creator commission, ad spend and return rate sit under advanced settings. Leave them at zero and the price only covers platform fees.",
          },
          {
            zh: "商家折扣是你自己出的降价，会从佣金基数里扣掉，也会从你的收入里扣掉。平台补贴相反：多数国家的交易手续费会把补贴加回基数。",
            en: "A seller discount is money you give up. It comes off the commission base and off your revenue. A platform subsidy is the opposite: in most markets the transaction fee adds it back into the base.",
          },
        ],
      },
      {
        type: "h2",
        text: { zh: "已经有售价时不要重算一遍再改价", en: "If you already have a price, don't invent a new one" },
      },
      {
        type: "p",
        text: {
          zh: "直播间价格、活动价、跟卖价往往是先定死的。这种时候用「倒推利润」：把售价填进去，看扣完费之后还剩多少。利润不够，再改成本、达人佣金或折扣，而不是先把售价抬到一个卖不掉的数字。",
          en: "Live prices, campaign prices and match-the-competitor prices are often fixed first. Use Reverse profit: type the price and see what is left. If it is not enough, change cost, creator commission or the discount, instead of pushing the price to a number that will not sell.",
        },
      },
      {
        type: "note",
        text: {
          zh: "汇率和费率都写在各国配置里，页脚标的是 2026 年 10 月。平台改表之后，这里不会自动变。",
          en: "Rates and exchange rates live in the country config. The footer says October 2026. When the platform changes a table, this site does not update by itself.",
        },
      },
    ],
  },
  {
    slug: "marketplace-vs-mall-philippines",
    tool: "ph",
    title: {
      zh: "菲律宾：普通店和 Mall 店差在哪几笔费",
      en: "Philippines: Marketplace vs Mall, which fees actually differ",
    },
    description: {
      zh: "普通店佣金大约 5.0%–7.3%，Mall 最高约 9.1%。运费服务费则是普通店更高：5.5% 对 Mall 的 5%。",
      en: "Marketplace commission is about 5.0%–7.3%. Mall goes up to about 9.1%. Shipping service fee goes the other way: 5.5% on Marketplace, 5% on Mall.",
    },
    blocks: [
      {
        type: "p",
        text: {
          zh: "只比佣金会选错店型。菲律宾普通店佣金看起来更低，但运费服务费比 Mall 高 0.5 个百分点，而且每件封顶都是 ₱100。便宜的货，封顶用不上，这 0.5 个点是实打实多出来的。",
          en: "Comparing commission alone picks the wrong shop type. Marketplace commission looks lower, but the shipping service fee is 0.5 percentage points higher than Mall, and both cap at ₱100 per item. On a cheap item the cap never bites, so that 0.5 point is real money.",
        },
      },
      {
        type: "h2",
        text: { zh: "目前能对上的差别", en: "Differences we can actually confirm" },
      },
      {
        type: "ul",
        items: [
          {
            zh: "普通店佣金大约 5.0%–7.3%：手机配件约 6.1%，美妆 6.8%，服装 7.3%。计算器默认电子 6.1%、其他 7.3%。",
            en: "Marketplace commission is about 5.0%–7.3%: phone accessories near 6.1%, beauty 6.8%, fashion 7.3%. The calculator defaults to 6.1% electronics and 7.3% other.",
          },
          {
            zh: "Mall 佣金最高大约 9.1%。完整 Mall 类目表我们没有，所以菲律宾计算器按普通店估算。你是 Mall，请把手填佣金改成后台那一档。",
            en: "Mall commission goes up to about 9.1%. We do not have the full Mall category sheet, so the Philippines calculator assumes Marketplace. If you are Mall, type the rate from Seller Center.",
          },
          {
            zh: "运费服务费：普通店 5.5%，Mall 5%，每件封顶 ₱100。",
            en: "Shipping service fee: 5.5% Marketplace, 5% Mall, capped at ₱100 per item.",
          },
        ],
      },
      {
        type: "h2",
        text: { zh: "两种店都要算的费用", en: "Fees both shop types still pay" },
      },
      {
        type: "ul",
        items: [
          {
            zh: "交易手续费 2.24%。平台补贴是否加回基数，官方说法还没核实，计算器按不加回处理。",
            en: "Transaction fee 2.24%. Whether platform subsidies go back into the base is not confirmed, so the calculator leaves them out.",
          },
          {
            zh: "2026-11-01 起卖家增长费对所有订单收取：电子、食品、大家电 1%，其他 1.5%。",
            en: "From 1 November 2026 the seller growth fee hits every order: 1% on electronics, food and large appliances, 1.5% on the rest.",
          },
          {
            zh: "订单处理费 2026-09-01 起从 ₱3 回到 ₱5，按单收，不按件数。送达后退货也不退这笔。新卖家首次上架 90 天内全免；老卖家每月前 50 单免。",
            en: "Order processing went back from ₱3 to ₱5 on 1 September 2026, once per order, not per item. A later return does not refund it. New sellers are exempt for 90 days after the first listing; existing sellers are exempt on the first 50 orders each month.",
          },
          {
            zh: "新卖家前 90 天还有免佣。免佣期用默认佣金去定价，免佣结束当天就会亏。",
            en: "New sellers also get commission waived for 90 days. Pricing with that waiver baked in loses money the day the waiver ends.",
          },
        ],
      },
      {
        type: "note",
        text: {
          zh: "计算器上的「跨境店 / 本地店」是增值税能不能抵扣，不是普通店 / Mall。两件事要分开看。",
          en: "The cross-border / local switch is about VAT credit, not Marketplace / Mall. Those are two different choices.",
        },
      },
    ],
  },
  {
    slug: "break-even-roas-for-beginner-sellers",
    tool: "roi",
    title: {
      zh: "新手怎么算保本 ROAS",
      en: "Break-even ROAS for beginner sellers",
    },
    description: {
      zh: "保本 ROAS = 售价 ÷ 扣掉广告之前还剩的利润。剩下 20%，保本大约就是 5。平台费没扣完，这个数会好看但会亏。",
      en: "Break-even ROAS = selling price ÷ profit left before ads. 20% left means about 5. Skip a platform fee and the number looks fine while the order loses money.",
    },
    blocks: [
      {
        type: "p",
        text: {
          zh: "ROAS 是广告带来的成交额除以广告花费。保本的意思是：广告把售价里还能拿去投流的那一部分正好花完，利润变成 0。本站 ROI 页用的就是这个算法：先把广告占比当成 0，算出扣完货本、物流、平台费、达人佣金和退货之后还剩多少，再用售价去除这个剩余。",
          en: "ROAS is ad-driven sales divided by ad spend. Break-even means the ad spend uses up exactly the part of the price you could still afford to spend, and profit hits zero. The ROI page does it this way: set ad spend to zero, keep what is left after product cost, logistics, platform fees, creator commission and returns, then divide the selling price by that leftover.",
        },
      },
      {
        type: "h2",
        text: { zh: "一个能心算的例子", en: "An example you can do in your head" },
      },
      {
        type: "p",
        text: {
          zh: "售价 100，扣完上面那些成本还剩 20。保本 ROAS = 100 / 20 = 5。也就是每花 1 块广告，至少要带回 5 块成交额，这一单才不亏。如果实际 ROAS 是 4，看起来「有量」，每一单仍在亏那 20 里面的一部分。",
          en: "Price 100, and 20 is left after those costs. Break-even ROAS = 100 / 20 = 5. Every 1 spent on ads has to bring back 5 in sales or the order loses money. A live ROAS of 4 can look busy and still eat into that 20.",
        },
      },
      {
        type: "h2",
        text: { zh: "新手最容易算错的三处", en: "Three mistakes that make the number look safe" },
      },
      {
        type: "ul",
        items: [
          {
            zh: "只用「售价 ÷ 广告费」，没扣佣金、交易手续费和增长费。保本 ROAS 会被算得太低。",
            en: "Using price ÷ ad spend without commission, transaction fee and growth fees. Break-even comes out too low.",
          },
          {
            zh: "达人佣金没算。达人带货的单，保本 ROAS 要比自播更高，因为可投广告的剩余更小。",
            en: "Leaving out creator commission. An affiliate order has a higher break-even ROAS, because less of the price is left for ads.",
          },
          {
            zh: "退货只当「少了一单收入」。菲律宾的订单处理费退货不退；货本和头程在退货里也常拿不回来。ROI 页用退货率把这部分折进利润。",
            en: "Treating a return as only a missing sale. In the Philippines the order processing fee is not refunded, and product plus inbound freight often don't come back either. The ROI page folds the return rate into profit.",
          },
        ],
      },
      {
        type: "note",
        text: {
          zh: "算出来是无穷大，说明不投广告这单已经不赚钱。先改售价或成本，再谈投放。",
          en: "If the result is infinite, the order already loses money with zero ads. Fix the price or the cost before buying traffic.",
        },
      },
    ],
  },
  {
    slug: "restricted-products-guide-2026",
    tool: "sea",
    title: {
      zh: "2026 禁售和限售：先分清「不能卖」和「能卖但费率不同」",
      en: "Restricted products in 2026: banned is not the same as a different fee",
    },
    description: {
      zh: "旧文有人停留了四十多秒，但原文没了。这里不列一份我们核对不全的禁售清单，只讲怎么查，以及哪些品类会改费率。",
      en: "The old post held a few readers for over forty seconds, and the text is gone. This does not invent a ban list. It says where to check, and which categories change the fee even when you may sell them.",
    },
    blocks: [
      {
        type: "p",
        text: {
          zh: "禁售清单以你那个国家的卖家中心为准，而且会改。这篇不复制一份「2026 完整禁售表」，因为对不上的清单比没有更危险。上架前在 Seller Center 搜类目，看是禁止、需要资质，还是直接能上。",
          en: "The banned list is whatever Seller Center shows for that market, and it changes. This post does not paste a \"complete 2026 ban list\", because a wrong list is worse than none. Before listing, search the category in Seller Center and see whether it is prohibited, needs a document, or can go up as-is.",
        },
      },
      {
        type: "h2",
        text: { zh: "能卖，但计算器默认值对不上的品", en: "Allowed, but the default fee is wrong" },
      },
      {
        type: "ul",
        items: [
          {
            zh: "新加坡 BXP 的限制商品包括虚拟商品、婴儿配方奶、金饰和半成品金。整单都是这类商品时，按标准佣金 9.81% 收，不收 BXP 服务费；只有一部分是时，佣金仍走优惠档 7.085%，但非限制商品要另收 BXP 服务费。",
            en: "Singapore BXP-restricted goods include virtual products, infant formula, gold jewellery and semi-finished gold. An order that is only those items pays the standard 9.81% commission and no BXP service fee. A mixed order still gets the 7.085% commission rate, and the non-restricted items pay the BXP service fee.",
          },
          {
            zh: "泰国把黄金、白银、铂金排除在 GMV Max 佣金减免的营收之外。能卖不等于能享受那 1.07 个点的减免。",
            en: "Thailand leaves gold, silver and platinum out of the revenue used for the GMV Max commission cut. Being allowed to sell them is not the same as getting that 1.07 point reduction.",
          },
          {
            zh: "预售在泰国另收 2.14%，在新加坡另收 1.09%，在印尼另收 3%。这三笔计算器都没加。",
            en: "Pre-order adds 2.14% in Thailand, 1.09% in Singapore and 3% in Indonesia. None of the three is in the calculator.",
          },
        ],
      },
      {
        type: "h2",
        text: { zh: "定价之前先做的三步", en: "Three checks before you price it" },
      },
      {
        type: "ul",
        items: [
          {
            zh: "确认这个国家允许这个类目，而不是只在别的国家上架成功过。",
            en: "Confirm the category is allowed in this market, not only that it listed somewhere else.",
          },
          {
            zh: "如果要资质，把办资质的时间和费用算进成本，不要只算采购价。",
            en: "If it needs a licence, put the time and the fee into cost. Purchase price alone is not the cost.",
          },
          {
            zh: "类目佣金和默认的两档（电子 / 其他）不一致时，用后台的百分比覆盖计算器。",
            en: "When the category commission is not the electronics or other default, overwrite the percent with the one from Seller Center.",
          },
        ],
      },
      {
        type: "note",
        text: {
          zh: "这篇不能当成合规意见。能不能卖，以卖家中心当次审核为准。",
          en: "This is not compliance advice. Whether you can sell it is whatever Seller Center decides on that listing.",
        },
      },
    ],
  },
  {
    slug: "crystal-silver-open-sale-2026",
    tool: "sea",
    title: {
      zh: "水晶和银饰开售之后，怎么定价",
      en: "Pricing crystal and silver after the category opens",
    },
    description: {
      zh: "旧网址是水晶、银饰开售。开售规则原文没了。能确定的是：贵金属经常不走普通佣金减免，要单独核类目费率。",
      en: "The old URL is about crystal and silver opening for sale. The policy text is gone. What still holds: precious metals are often left out of the usual commission discount, so check the category rate on its own.",
    },
    blocks: [
      {
        type: "p",
        text: {
          zh: "旧站有一篇 crystal-silver-open-sale-2026。这类「某品类开放售卖」的通知每年措辞都不同，原文已经不在。不要把这篇当成 2026 年的开售公告。开没开、要不要资质，仍去卖家中心看你的市场。",
          en: "The old site had a post at crystal-silver-open-sale-2026. \"This category is now open\" notices are rewritten every year, and that text is gone. Do not read this page as the 2026 opening announcement. Whether it is open, and whether you need a document, is in Seller Center for your market.",
        },
      },
      {
        type: "h2",
        text: { zh: "开了之后，费率通常也不跟普通饰品走", en: "Once it is open, the fee is often not the fashion rate" },
      },
      {
        type: "ul",
        items: [
          {
            zh: "泰国：黄金、白银、铂金不计入 GMV Max 佣金减免用的营收。银饰不要默认自己能减那 1.07 个点。",
            en: "Thailand: gold, silver and platinum are excluded from the revenue that qualifies for the GMV Max commission cut. Don't assume silver gets the 1.07 point reduction.",
          },
          {
            zh: "新加坡：金饰和半成品金属于 BXP 限制商品。和普通商品混在一单里，费率算法会分成两段，见禁售那篇里的例子。",
            en: "Singapore: gold jewellery and semi-finished gold are BXP-restricted. Mix them with a normal item and the order splits into two fee treatments. The restricted-products post has the example.",
          },
          {
            zh: "水晶如果被分到普通饰品类目，就用该类目佣金，不要用电子档。六国默认值只有「电子 / 其他」两档，饰品应走「其他」，再按后台改百分比。",
            en: "If crystal is filed under ordinary accessories, use that category's commission, not the electronics bucket. The calculator only has electronics and other. Accessories belong in other, then you replace the percent with the Seller Center figure.",
          },
        ],
      },
      {
        type: "h2",
        text: { zh: "客单价高时，封顶会改变结论", en: "A high price can hit the cap and change the answer" },
      },
      {
        type: "p",
        text: {
          zh: "银饰单价常常高过日用小商品。泰国增长服务费每件 199 泰铢封顶，新加坡电子类佣金从 2026-12-28 起每件封顶 S$50，马来西亚 BXP 服务费每件封顶 RM54，印尼动态佣金每件封顶 Rp60,000。封顶生效之后，费率不再随售价线性涨，利润率会比「售价 × 百分比」好看。计算器已经按这些封顶处理，手算时别忘了。",
          en: "Silver often costs more than a small everyday item. Thailand caps the growth fee at 199 baht per item, Singapore caps electronics commission at S$50 from 28 Dec 2026, Malaysia caps the BXP service fee at RM54, and Indonesia caps dynamic commission at Rp60,000. After the cap, the fee stops rising in a straight line with price, so the margin is better than price × percent. The calculator applies these caps. A hand calculation that forgets them is wrong.",
        },
      },
      {
        type: "note",
        text: {
          zh: "贵金属还常被排除在广告优惠之外。保本 ROAS 要用「不能减免」的佣金来算，不要用活动页上的优惠费率。",
          en: "Precious metals are often excluded from ad discounts too. Work out break-even ROAS with the commission you actually pay, not the promotional rate on a campaign page.",
        },
      },
    ],
  },
  {
    slug: "global-market-fees-2026",
    tool: "multi",
    title: {
      zh: "2026 年费率对照：先看这六个还在算的市场",
      en: "2026 fee comparison: the six markets this calculator still prices",
    },
    description: {
      zh: "旧站还有美、英、德、法、意、西、日的计算器，流量很小，费率表没留下来。这篇只对照现在能算的六个东南亚市场。",
      en: "The old site also had US, UK, Germany, France, Italy, Spain and Japan calculators. Traffic was small and those fee sheets were not recovered. This post only compares the six Southeast Asian markets we still calculate.",
    },
    blocks: [
      {
        type: "p",
        text: {
          zh: "旧站路径里有 /us-calculator、/uk-calculator、/de-calculator 这些页面。四个多月里每个市场只有十几次浏览，而且费率原文没留下，所以这次没有恢复。下面是六个仍在计算器里的市场，数字是 2027-01-02 核对的默认档（新加坡含 12 月 28 日生效的新表），不是该类目的全部费率。",
          en: "The old paths included /us-calculator, /uk-calculator, /de-calculator and the rest. Each of those markets had only a handful of views over four months, and the fee sheets were not recovered, so they are not back. Below are the six markets the calculator still runs. Figures are the 2 Jan 2027 defaults (including Singapore's 28 Dec rate table), not every category.",
        },
      },
      {
        type: "h2",
        text: { zh: "默认档一眼对照", en: "Default rates side by side" },
      },
      {
        type: "ul",
        items: [
          {
            zh: "泰国：佣金默认 10.70%，交易手续费 3.21%（含平台补贴），增长服务费 6.96% / 8.03%（封顶 199 泰铢），基础设施费 1.07 泰铢。增值税 7%。",
            en: "Thailand: commission defaults to 10.70%, transaction fee 3.21% including platform subsidies, growth fee 6.96% / 8.03% capped at 199 baht, infrastructure fee 1.07 baht. VAT 7%.",
          },
          {
            zh: "越南：电子默认佣金 8%，其他 14%（实际范围大约 1.5%–16%）。交易手续费 6%。订单处理费 3,000 越南盾。增值税默认 10%。",
            en: "Vietnam: electronics commission defaults to 8%, other to 14% (real range is about 1.5%–16%). Transaction fee 6%. Order processing 3,000 dong. VAT defaults to 10%.",
          },
          {
            zh: "菲律宾：电子 6.1%，其他 7.3%。交易手续费 2.24%（基数为商家折扣后价格加买家支付的运费）。运费服务费 5.5%（封顶 ₱100），卖家增长费 1% / 1.5%，订单处理费 ₱5。增值税 12%。",
            en: "Philippines: electronics 6.1%, other 7.3%. Transaction fee 2.24% of the price after seller discount plus buyer-paid shipping. Shipping service fee 5.5% capped at ₱100, seller growth fee 1% / 1.5%, order processing ₱5. VAT 12%.",
          },
          {
            zh: "马来西亚：非 BXP 电子约 12.96%，其他约 15.99%。交易手续费 3.78%。平台支持费 RM0.54。BXP 佣金更低，但另收 4.86% 服务费（封顶 RM54）。SST 默认按 8% 估算。",
            en: "Malaysia: non-BXP electronics about 12.96%, other about 15.99%. Transaction fee 3.78%. Platform support RM0.54. BXP commission is lower, plus a 4.86% service fee capped at RM54. SST is estimated at 8%.",
          },
          {
            zh: "新加坡：2026-12-28 起多数类目及默认标准佣金 11.99%，BXP 8.72%（部分类目更低）。交易手续费 3.27%。电子类平台佣金每件封顶 S$50。BXP 服务费电子类 3.27%，其他类目 5.45%（封顶 S$30）。GST 9%。",
            en: "Singapore: from 28 Dec 2026 most categories & default standard commission are 11.99%, BXP 8.72% (some categories lower). Transaction fee 3.27%. Electronics platform commission is capped at S$50 per item. The BXP service fee is 3.27% for electronics and 5.45% for other categories (cap S$30). GST 9%.",
          },
          {
            zh: "印尼：电子默认佣金 10%（手机配件），其他 9.25%（服饰美妆），另加动态佣金 3% / 8%（封顶 Rp60,000）。没有单独的百分比交易手续费。订单处理费 Rp1,250。PPN 11%。",
            en: "Indonesia: electronics commission defaults to 10% (phone accessories), other to 9.25% (fashion and beauty), plus dynamic commission of 3% / 8% capped at Rp60,000. There is no separate percent transaction fee. Order processing Rp1,250. PPN 11%.",
          },
        ],
      },
      {
        type: "p",
        text: {
          zh: "同一个货要选市场，用多国对比页一次填成本，不要把泰国的 10.70% 套到菲律宾上。菲律宾佣金低，但运费服务费和 12% 增值税会把差价吃回去。",
          en: "To choose a market for one product, use the multi-country page and enter the cost once. Don't paste Thailand's 10.70% onto the Philippines. Philippine commission is lower, and the shipping service fee plus 12% VAT can eat the gap.",
        },
      },
      {
        type: "note",
        text: {
          zh: "美、英、欧、日如果还要做，需要各自的官方费率表。没有表之前，这个计算器不出那些国家的价。",
          en: "US, UK, Europe and Japan need their own official fee sheets before this calculator will price them. Without the sheet, it does not invent a price.",
        },
      },
    ],
  },
  {
    slug: "tiktok-shop-66-sale-guide",
    tool: "reverse",
    title: {
      zh: "6.6 大促：折扣打下去之后，利润怎么验",
      en: "6.6 sale: check the margin after the discount, not before",
    },
    description: {
      zh: "大促规则每年换，原文没留下。能复用的是算法：商家自己出的折扣会同时砍掉收入和佣金基数，大促日有的国家还会加服务费。",
      en: "Campaign rules change every year, and the original post is gone. The part that still works: a discount you fund cuts both revenue and the commission base, and some markets add a service fee on campaign days.",
    },
    blocks: [
      {
        type: "p",
        text: {
          zh: "6.6 的报名门槛、库存要求和官方补贴比例，以当年卖家中心的活动页为准。这篇不写一份已经对不上的玩法。它只回答定价问题：活动价定了之后，你还赚不赚。",
          en: "Enrolment rules, stock requirements and the official subsidy split are whatever that year's campaign page says. This post does not recreate a playbook that no longer matches. It only answers the pricing question: after the campaign price is set, do you still make money?",
        },
      },
      {
        type: "h2",
        text: { zh: "先分清两种「减钱」", en: "Split the two kinds of money off" },
      },
      {
        type: "ul",
        items: [
          {
            zh: "商家折扣：你出的。佣金按「成交价减商家折扣」算，你的收入也少这一截。在倒推利润页把它填进「商家折扣」。",
            en: "Seller discount: you pay it. Commission is charged on price minus that discount, and your revenue drops by the same amount. On Reverse profit, put it in Seller discount.",
          },
          {
            zh: "平台补贴：平台出的。买家付得更少，但泰国、越南、马来西亚、新加坡的交易手续费会把补贴加回基数。不要把它当成你的折扣填进去。",
            en: "Platform subsidy: the platform pays it. The buyer pays less, but Thailand, Vietnam, Malaysia and Singapore add the subsidy back into the transaction-fee base. Don't type it in as your discount.",
          },
        ],
      },
      {
        type: "h2",
        text: { zh: "大促日会变的费率", en: "Rates that change on campaign days" },
      },
      {
        type: "ul",
        items: [
          {
            zh: "马来西亚 BXP 服务费，平常计算器按 4.86%，大促日官方是 7.02%。大促报价时把这一项在佣金或备注里加回去，否则活动价会偏乐观。",
            en: "Malaysia's BXP service fee is 4.86% in the calculator on a normal day and 7.02% on a campaign day. Add the gap back when you quote a campaign price, or the price looks too profitable.",
          },
          {
            zh: "新加坡 BXP 在大促日再加 1.09%（含 9% GST）。计算器按平日费率计算：电子类 3.27%，其他类目 5.45%。",
            en: "Singapore BXP adds another 1.09% on campaign days, GST included. The calculator uses normal-day rates: 3.27% for electronics and 5.45% for other categories.",
          },
          {
            zh: "达人佣金在大促常常临时加码。高级设置里的达人佣金要改成活动约定，不要沿用日常 8%。",
            en: "Creator commission is often raised for the campaign. Change the advanced-setting percent to the campaign deal. Don't keep the everyday 8%.",
          },
        ],
      },
      {
        type: "p",
        text: {
          zh: "验算方法：打开倒推利润，售价填活动价，商家折扣填你额外再让的那一截（如果活动价已经是折后价，折扣填 0，不要减两次）。利润率变成 0 附近或负数，就不要用这个活动价冲销量。保本 ROAS 也要用这个活动价重算，因为分母变小了。",
          en: "To check it: open Reverse profit, put the campaign price in, and put only the extra money you still give away into Seller discount. If the campaign price is already the discounted price, leave the discount at 0 so you don't subtract twice. If the margin sits around zero or below, don't use that price to chase volume. Recalculate break-even ROAS on the campaign price too, because the leftover profit is smaller.",
        },
      },
      {
        type: "note",
        text: {
          zh: "官方如果在 6.6 临时改佣金或免一笔固定费，以活动页为准，然后把计算器里的佣金率和「适用豁免」改成活动规则。",
          en: "If the platform temporarily changes commission or waives a fixed fee for 6.6, follow the campaign page, then change the commission percent and the waiver switch to match.",
        },
      },
    ],
  },
];

/** 全部文章，顺序就是列表页顺序 */
export function listBlogPosts(): BlogPost[] {
  return POSTS;
}

/**
 * 按网址最后一段取文章
 * @param slug 例如 "thailand-fee-change-april-2026"
 * @returns 找不到时返回 undefined
 */
export function getBlogPost(slug: string): BlogPost | undefined {
  return POSTS.find((post) => post.slug === slug);
}
