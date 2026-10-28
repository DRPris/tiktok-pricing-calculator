/**
 * Design Philosophy: Modern Business Tool Aesthetic
 * - Professional, efficient, precise design language
 * - Deep blue primary color for trust and stability
 * - Amber accent color for key data and CTAs
 * - Multi-country support with dynamic fee calculation
 * - Dual currency display (local + CNY)
 * - Country-specific fee structures
 */

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CurrencyDisplay } from "@/components/CurrencyDisplay";
import {
  COUNTRIES,
  COUNTRY_LIST,
  DATA_VERSION_LABEL,
  getDefaultCommissionRate,
  hasFixedFeeWaiver,
  type Category,
} from "@/lib/countryConfig";
import { calculatePricing, type TaxMode } from "@/lib/pricing";
import { Calculator, Printer, Globe, Info, TrendingUp, AlertCircle, ExternalLink, Calendar } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

/**
 * 把输入框里的文字安全地转成数字
 * 为什么需要：用户可能清空输入框、粘贴非数字或输入负数，直接 Number() 会得到 NaN 或负值，
 * 导致整个计算结果变成 NaN。这里统一兜底为 0，并且不允许负数。
 * @param value 输入框的字符串，例如 "12.5"
 * @returns 有效的非负数字，例如 12.5；无效输入返回 0
 */
function toSafeNumber(value: string): number {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export default function Home() {
  const [countryCode, setCountryCode] = useState("TH");
  const [purchaseCostCNY, setPurchaseCostCNY] = useState(20);
  const [logisticsCostCNY, setLogisticsCostCNY] = useState(5.5);
  const [category, setCategory] = useState<Category>("other");
  const [dutyRate, setDutyRate] = useState(0.3);
  const [targetProfitRate, setTargetProfitRate] = useState(0.3);
  const [platformSubsidy, setPlatformSubsidy] = useState(0);
  const [sellerDiscount, setSellerDiscount] = useState(0);
  const [isBXP, setIsBXP] = useState(true);
  const [applyFixedFeeWaiver, setApplyFixedFeeWaiver] = useState(false);
  const [taxMode, setTaxMode] = useState<TaxMode>("crossborder");
  const [returnRate, setReturnRate] = useState(0.05);
  // null 表示使用该国默认佣金；用户手动填写后变成具体数字
  const [commissionOverride, setCommissionOverride] = useState<number | null>(null);

  const currentCountry = COUNTRIES[countryCode];
  const defaultCommissionRate = getDefaultCommissionRate(currentCountry, category, isBXP);
  const commissionRate = commissionOverride ?? defaultCommissionRate;

  // 切换国家 / 类目 / BXP 时，佣金默认值会变，手动填写的值不再适用，所以重置
  useEffect(() => {
    setCommissionOverride(null);
  }, [countryCode, category, isBXP]);

  const purchaseCostLocal = purchaseCostCNY / currentCountry.exchangeRateToCNY;
  const logisticsCostLocal = logisticsCostCNY / currentCountry.exchangeRateToCNY;

  // useMemo：只有输入变化时才重新计算，避免每次渲染都跑一遍二分查找
  const result = useMemo(
    () =>
      calculatePricing({
        countryCode,
        purchaseCost: purchaseCostLocal,
        logisticsCost: logisticsCostLocal,
        category,
        commissionRate,
        dutyRate,
        targetProfitRate,
        platformSubsidy,
        sellerDiscount,
        isBXP,
        applyFixedFeeWaiver,
        taxMode,
        returnRate,
      }),
    [
      countryCode,
      purchaseCostLocal,
      logisticsCostLocal,
      category,
      commissionRate,
      dutyRate,
      targetProfitRate,
      platformSubsidy,
      sellerDiscount,
      isBXP,
      applyFixedFeeWaiver,
      taxMode,
      returnRate,
    ]
  );

  const waiverNotes = currentCountry.fixedFees.filter((f) => f.waiverNote);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center">
                <Calculator className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">东南亚TikTok Shop定价计算器</h1>
                <p className="text-sm text-muted-foreground">支持人民币输入 · 国家特定费用 · 自动汇率转换</p>
              </div>
            </div>
            {/* 浏览器打印对话框里可以直接选择“存储为 PDF” */}
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="h-4 w-4 mr-2" />
              打印 / 保存PDF
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Column: Input Controls */}
          <div className="space-y-6">
            {/* Country Selection */}
            <Card className="shadow-lg animate-fade-up border-primary/20">
              <CardHeader className="bg-gradient-to-r from-primary/5 to-accent/5">
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5 text-primary" />
                  选择目标市场
                </CardTitle>
                <CardDescription>不同国家的费率标准和特殊费用有所差异</CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <Select value={countryCode} onValueChange={setCountryCode}>
                  <SelectTrigger className="text-lg font-medium h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRY_LIST.map((country) => (
                      <SelectItem key={country.code} value={country.code}>
                        {country.nameCN} ({country.name}) - {country.currencySymbol}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm font-medium">当前汇率</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    1 {currentCountry.currency} = ¥{currentCountry.exchangeRateToCNY.toFixed(6).replace(/0+$/, "")}
                  </p>
                </div>

                {/* BXP 选项（马来西亚、新加坡） */}
                {currentCountry.hasBXP && (
                  <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-blue-900 dark:text-blue-100">BXP卖家 (Bonus Extra Program)</p>
                        <p className="text-xs text-blue-700 dark:text-blue-300 mt-1">
                          佣金更低，但每单另收BXP服务费，总成本不一定更低
                        </p>
                      </div>
                      <Switch checked={isBXP} onCheckedChange={setIsBXP} />
                    </div>
                  </div>
                )}

                {/* 固定费用豁免（泰国基础设施费、菲律宾订单处理费、马来西亚平台支持费） */}
                {hasFixedFeeWaiver(currentCountry) && (
                  <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex-1">
                        <p className="text-sm font-medium text-green-900 dark:text-green-100">适用固定费用豁免</p>
                        {waiverNotes.map((fee) => (
                          <p key={fee.key} className="text-xs text-green-700 dark:text-green-300 mt-1">
                            {fee.label}：{fee.waiverNote}
                          </p>
                        ))}
                      </div>
                      <Switch checked={applyFixedFeeWaiver} onCheckedChange={setApplyFixedFeeWaiver} />
                    </div>
                  </div>
                )}

                {currentCountry.newSellerBenefit && (
                  <div className="p-3 bg-accent/10 rounded-lg border border-accent/20">
                    <p className="text-sm font-medium text-accent-foreground flex items-center gap-2">
                      <Info className="h-4 w-4" />
                      新商家优惠
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">{currentCountry.newSellerBenefit}</p>
                  </div>
                )}

                {/* 数据更新日期和官方文档 */}
                <div className="p-3 bg-muted/30 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-medium flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      数据更新日期
                    </p>
                    <span className="text-xs text-muted-foreground">{currentCountry.lastUpdated}</span>
                  </div>
                  {currentCountry.officialDocs && currentCountry.officialDocs.length > 0 && (
                    <div className="space-y-1.5 mt-2">
                      <p className="text-xs font-medium text-muted-foreground">官方文档参考：</p>
                      {currentCountry.officialDocs.map((doc) => (
                        <a
                          key={doc.url}
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-xs text-primary hover:underline"
                        >
                          <ExternalLink className="h-3 w-3" />
                          {doc.label}
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {/* 国家特殊功能提示 */}
                {currentCountry.specialFeatures && currentCountry.specialFeatures.length > 0 && (
                  <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                    <p className="text-sm font-medium text-amber-900 dark:text-amber-100 flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" />
                      {currentCountry.nameCN}市场特点
                    </p>
                    <ul className="text-xs text-amber-700 dark:text-amber-300 mt-2 space-y-1">
                      {currentCountry.specialFeatures.map((feature, index) => (
                        <li key={index}>• {feature}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-lg animate-fade-up" style={{ animationDelay: "0.1s" }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5 text-primary" />
                  基础参数设置
                </CardTitle>
                <CardDescription>使用人民币输入，自动转换为目标市场货币</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="purchase-cost">采购成本 (人民币 ¥)</Label>
                  <Input
                    id="purchase-cost"
                    type="number"
                    min={0}
                    value={purchaseCostCNY}
                    onChange={(e) => setPurchaseCostCNY(toSafeNumber(e.target.value))}
                    className="text-lg font-medium"
                  />
                  <p className="text-xs text-muted-foreground">
                    ≈ {currentCountry.currencySymbol}{purchaseCostLocal.toFixed(2)} {currentCountry.currency}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="logistics-cost">物流成本 (人民币 ¥/件)</Label>
                  <Input
                    id="logistics-cost"
                    type="number"
                    min={0}
                    value={logisticsCostCNY}
                    onChange={(e) => setLogisticsCostCNY(toSafeNumber(e.target.value))}
                    className="text-lg font-medium"
                  />
                  <p className="text-xs text-muted-foreground">
                    ≈ {currentCountry.currencySymbol}{logisticsCostLocal.toFixed(2)} {currentCountry.currency}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">商品类目</Label>
                  <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
                    <SelectTrigger id="category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="electronics">电子产品</SelectItem>
                      <SelectItem value="other">其他品类</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="commission-rate">
                      佣金率 (%)
                      {currentCountry.hasBXP && (isBXP ? " · BXP" : " · 非BXP")}
                    </Label>
                    {commissionOverride !== null && (
                      <button
                        type="button"
                        className="text-xs text-primary hover:underline"
                        onClick={() => setCommissionOverride(null)}
                      >
                        恢复默认 {(defaultCommissionRate * 100).toFixed(2)}%
                      </button>
                    )}
                  </div>
                  <Input
                    id="commission-rate"
                    type="number"
                    min={0}
                    step={0.01}
                    // 四舍五入到两位小数，避免 0.107*100 显示成 10.700000000000001
                    value={Math.round(commissionRate * 10000) / 100}
                    onChange={(e) => setCommissionOverride(toSafeNumber(e.target.value) / 100)}
                    className="text-lg font-medium"
                  />
                  <p className="text-xs text-muted-foreground">{currentCountry.commission.rangeNote}</p>
                  <p className="text-xs text-muted-foreground">请按卖家后台显示的类目佣金填写，默认值仅为常见类目参考</p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg animate-fade-up" style={{ animationDelay: "0.2s" }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  税费与利润设置
                </CardTitle>
                <CardDescription>配置关税税率和目标利润率</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="tax-mode">店铺类型（影响{currentCountry.vatName}计算）</Label>
                  <Select value={taxMode} onValueChange={(v) => setTaxMode(v as TaxMode)}>
                    <SelectTrigger id="tax-mode">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="crossborder">跨境店（中国主体发货）</SelectItem>
                      <SelectItem value="local">本地店（当地注册，可抵扣进项税）</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {taxMode === "crossborder"
                      ? "进口关税、进口环节税、销售环节税全部计入，结果偏保守"
                      : `进口环节${currentCountry.vatName}可抵扣销售环节${currentCountry.vatName}，只交差额`}
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duty-rate">关税税率 (%)</Label>
                  <Input
                    id="duty-rate"
                    type="number"
                    min={0}
                    value={Math.round(dutyRate * 10000) / 100}
                    onChange={(e) => setDutyRate(toSafeNumber(e.target.value) / 100)}
                    className="text-lg font-medium"
                  />
                  <p className="text-xs text-muted-foreground">
                    {currentCountry.nameCN}关税范围：{currentCountry.dutyRateRange[0] * 100}% - {currentCountry.dutyRateRange[1] * 100}%
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profit-rate">目标利润率 (%，按成本计算)</Label>
                  <Input
                    id="profit-rate"
                    type="number"
                    min={0}
                    value={Math.round(targetProfitRate * 10000) / 100}
                    onChange={(e) => setTargetProfitRate(toSafeNumber(e.target.value) / 100)}
                    className="text-lg font-medium"
                  />
                  <p className="text-xs text-muted-foreground">例如 30% 表示利润 = 采购成本 + 物流成本的 30%</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="return-rate">退货率 (%)</Label>
                  <Input
                    id="return-rate"
                    type="number"
                    min={0}
                    max={100}
                    value={Math.round(returnRate * 10000) / 100}
                    onChange={(e) => setReturnRate(Math.min(toSafeNumber(e.target.value), 100) / 100)}
                    className="text-lg font-medium"
                  />
                  <p className="text-xs text-muted-foreground">
                    退货会导致收入损失，建议根据历史数据设置
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg animate-fade-up" style={{ animationDelay: "0.3s" }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Info className="h-5 w-5 text-primary" />
                  补贴与折扣 (可选)
                </CardTitle>
                <CardDescription>设置平台补贴和商家折扣金额（本地货币）</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="platform-subsidy">平台补贴 ({currentCountry.currency})</Label>
                  <Input
                    id="platform-subsidy"
                    type="number"
                    min={0}
                    value={platformSubsidy}
                    onChange={(e) => setPlatformSubsidy(toSafeNumber(e.target.value))}
                    className="text-lg font-medium"
                  />
                  {platformSubsidy > 0 && (
                    <p className="text-xs text-muted-foreground">
                      ≈ ¥{(platformSubsidy * currentCountry.exchangeRateToCNY).toFixed(2)}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="seller-discount">商家折扣 ({currentCountry.currency})</Label>
                  <Input
                    id="seller-discount"
                    type="number"
                    min={0}
                    value={sellerDiscount}
                    onChange={(e) => setSellerDiscount(toSafeNumber(e.target.value))}
                    className="text-lg font-medium"
                  />
                  {sellerDiscount > 0 && (
                    <p className="text-xs text-muted-foreground">
                      ≈ ¥{(sellerDiscount * currentCountry.exchangeRateToCNY).toFixed(2)}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Results */}
          <div className="space-y-6">
            {!result && (
              <Card className="shadow-xl border-red-200 bg-red-50 dark:bg-red-950/20">
                <CardHeader>
                  <CardTitle className="text-red-700 dark:text-red-300 flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    无法计算
                  </CardTitle>
                  <CardDescription>
                    佣金、各项比例费用和税率加起来已经达到或超过售价的 100%，无论定价多高都无法盈利。请检查佣金率等输入。
                  </CardDescription>
                </CardHeader>
              </Card>
            )}
            {result && (
              <>
                <Card className="shadow-xl bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 animate-fade-up">
                  <CardHeader>
                    <CardTitle className="text-2xl">定价结果</CardTitle>
                    <CardDescription>
                      基于{currentCountry.nameCN}市场费率计算
                      {currentCountry.hasBXP && ` (${isBXP ? "BXP卖家" : "非BXP卖家"})`}
                      {taxMode === "local" ? " · 本地店" : " · 跨境店"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="space-y-3">
                      <div className="flex justify-between items-baseline">
                        <span className="text-sm text-muted-foreground">含税零售价 (商品标价)</span>
                        <CurrencyDisplay
                          amount={result.retailPrice}
                          currencySymbol={currentCountry.currencySymbol}
                          exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                          size="xl"
                          className="text-primary"
                        />
                      </div>
                      <Separator />
                      <div className="flex justify-between items-baseline">
                        <span className="text-sm text-muted-foreground">税前售价</span>
                        <CurrencyDisplay
                          amount={result.preTaxPrice}
                          currencySymbol={currentCountry.currencySymbol}
                          exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                          size="lg"
                        />
                      </div>
                      {(sellerDiscount > 0 || platformSubsidy > 0) && (
                        <>
                          <Separator />
                          <div className="flex justify-between items-baseline">
                            <span className="text-sm text-muted-foreground">消费者实付</span>
                            <CurrencyDisplay
                              amount={result.buyerPays}
                              currencySymbol={currentCountry.currencySymbol}
                              exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                              size="lg"
                              className="text-accent"
                            />
                          </div>
                        </>
                      )}
                    </div>

                    <div className="bg-accent/10 rounded-lg p-4 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">实际利润</span>
                        <CurrencyDisplay
                          amount={result.revenue.actualProfit}
                          currencySymbol={currentCountry.currencySymbol}
                          exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                          size="lg"
                          className="text-green-600"
                        />
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">成本利润率</span>
                        <span className="text-lg font-bold text-green-600">
                          {(result.revenue.profitRate * 100).toFixed(2)}%
                        </span>
                      </div>
                    </div>

                    {result.returnLoss.returnRate > 0 && (
                      <div className="bg-orange-50 dark:bg-orange-950/20 rounded-lg p-4 space-y-2 border border-orange-200 dark:border-orange-800">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-orange-900 dark:text-orange-100">退货损失 ({(result.returnLoss.returnRate * 100).toFixed(1)}%)</span>
                          <CurrencyDisplay
                            amount={result.returnLoss.returnCost}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="md"
                            className="text-orange-600 dark:text-orange-400"
                          />
                        </div>
                        <Separator />
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium text-orange-900 dark:text-orange-100">调整后利润</span>
                          <CurrencyDisplay
                            amount={result.returnLoss.adjustedProfit}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="lg"
                            className="text-orange-700 dark:text-orange-300 font-bold"
                          />
                        </div>
                        <div className="flex justify-between">
                          <span className="text-sm font-medium text-orange-900 dark:text-orange-100">调整后成本利润率</span>
                          <span className="text-lg font-bold text-orange-700 dark:text-orange-300">
                            {(result.returnLoss.adjustedProfitRate * 100).toFixed(2)}%
                          </span>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <Card className="shadow-lg animate-fade-up" style={{ animationDelay: "0.1s" }}>
                  <CardHeader>
                    <CardTitle>费用明细</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Tabs defaultValue="costs" className="w-full">
                      <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="costs">成本</TabsTrigger>
                        <TabsTrigger value="taxes">税费</TabsTrigger>
                        <TabsTrigger value="platform">平台</TabsTrigger>
                        <TabsTrigger value="revenue">收益</TabsTrigger>
                      </TabsList>

                      <TabsContent value="costs" className="space-y-3 mt-4">
                        <div className="flex justify-between py-2 items-center">
                          <span className="text-sm">采购成本</span>
                          <CurrencyDisplay
                            amount={result.costs.purchaseCost}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="sm"
                          />
                        </div>
                        <div className="flex justify-between py-2 items-center">
                          <span className="text-sm">物流成本</span>
                          <CurrencyDisplay
                            amount={result.costs.logisticsCost}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="sm"
                          />
                        </div>
                        <Separator />
                        <div className="flex justify-between py-2 items-center">
                          <span className="font-semibold">成本合计</span>
                          <CurrencyDisplay
                            amount={result.costs.totalCost}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="md"
                          />
                        </div>
                      </TabsContent>

                      <TabsContent value="taxes" className="space-y-3 mt-4">
                        <div className="flex justify-between py-2 items-center">
                          <span className="text-sm">进口关税</span>
                          <CurrencyDisplay
                            amount={result.taxes.importDuty}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="sm"
                          />
                        </div>
                        <div className="flex justify-between py-2 items-center">
                          <span className="text-sm">进口环节{currentCountry.vatName}</span>
                          <CurrencyDisplay
                            amount={result.taxes.importVAT}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="sm"
                          />
                        </div>
                        <div className="flex justify-between py-2 items-center">
                          <span className="text-sm">销售环节{currentCountry.vatName}</span>
                          <CurrencyDisplay
                            amount={result.taxes.salesVAT}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="sm"
                          />
                        </div>
                        {result.taxes.inputVATCredit !== 0 && (
                          <div className="flex justify-between py-2 items-center">
                            <span className="text-sm">进项税抵扣</span>
                            <CurrencyDisplay
                              amount={result.taxes.inputVATCredit}
                              currencySymbol={currentCountry.currencySymbol}
                              exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                              size="sm"
                              className="text-green-600"
                            />
                          </div>
                        )}
                        <Separator />
                        <div className="flex justify-between py-2 items-center">
                          <span className="font-semibold">税费合计</span>
                          <CurrencyDisplay
                            amount={result.taxes.totalTax}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="md"
                            className="text-blue-600"
                          />
                        </div>
                        <div className="text-xs text-muted-foreground mt-2">
                          {currentCountry.vatName}税率：{(currentCountry.vatRate * 100).toFixed(0)}%
                        </div>
                      </TabsContent>

                      <TabsContent value="platform" className="space-y-3 mt-4">
                        <div className="flex justify-between py-2 items-center">
                          <span className="text-sm">平台佣金 ({(result.platformFees.commissionRate * 100).toFixed(2)}%)</span>
                          <CurrencyDisplay
                            amount={result.platformFees.commission}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="sm"
                          />
                        </div>
                        {result.platformFees.percentFees.map((fee) => (
                          <div key={fee.key} className="flex justify-between py-2 items-center">
                            <span className="text-sm">{fee.label}</span>
                            <CurrencyDisplay
                              amount={fee.amount}
                              currencySymbol={currentCountry.currencySymbol}
                              exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                              size="sm"
                            />
                          </div>
                        ))}
                        <div className="flex justify-between py-2 items-center">
                          <span className="text-sm">交易手续费 ({(currentCountry.transactionFee.rate * 100).toFixed(2)}%)</span>
                          <CurrencyDisplay
                            amount={result.platformFees.transaction}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="sm"
                          />
                        </div>
                        {result.platformFees.fixedFees.map((fee) => (
                          <div key={fee.key} className="flex justify-between py-2 items-center">
                            <span className="text-sm">
                              {fee.label}
                              {fee.amount === 0 && <span className="text-xs text-green-600 ml-1">(已豁免)</span>}
                            </span>
                            <CurrencyDisplay
                              amount={fee.amount}
                              currencySymbol={currentCountry.currencySymbol}
                              exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                              size="sm"
                            />
                          </div>
                        ))}
                        <Separator />
                        <div className="flex justify-between py-2 items-center">
                          <span className="font-semibold">平台费用合计</span>
                          <CurrencyDisplay
                            amount={result.platformFees.totalFees}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="md"
                            className="text-purple-600"
                          />
                        </div>
                      </TabsContent>

                      <TabsContent value="revenue" className="space-y-3 mt-4">
                        <div className="flex justify-between py-2 items-center">
                          <span className="text-sm">商家实际收入</span>
                          <CurrencyDisplay
                            amount={result.revenue.actualRevenue}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="sm"
                          />
                        </div>
                        <div className="flex justify-between py-2 items-center">
                          <span className="text-sm">总成本</span>
                          <div className="flex flex-col items-end text-red-600">
                            <span className="text-sm font-bold">
                              -{currentCountry.currencySymbol}{result.costs.totalCost.toFixed(2)}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              ≈ -¥{(result.costs.totalCost * currentCountry.exchangeRateToCNY).toFixed(2)}
                            </span>
                          </div>
                        </div>
                        <Separator />
                        <div className="flex justify-between py-2 items-center">
                          <span className="font-semibold">净利润</span>
                          <CurrencyDisplay
                            amount={result.revenue.actualProfit}
                            currencySymbol={currentCountry.currencySymbol}
                            exchangeRateToCNY={currentCountry.exchangeRateToCNY}
                            size="md"
                            className="text-green-600"
                          />
                        </div>
                        <div className="flex justify-between py-2">
                          <span className="font-semibold">成本利润率</span>
                          <span className="font-bold text-lg text-green-600">
                            {(result.revenue.profitRate * 100).toFixed(2)}%
                          </span>
                        </div>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>

                {/* Country-specific notes */}
                {currentCountry.notes && currentCountry.notes.length > 0 && (
                  <Card className="shadow-lg animate-fade-up" style={{ animationDelay: "0.2s" }}>
                    <CardHeader>
                      <CardTitle className="text-base">{currentCountry.nameCN}市场特别说明</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        {currentCountry.notes.map((note, index) => (
                          <li key={index}>• {note}</li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>

        {/* Info Section */}
        <Card className="mt-8 shadow-lg animate-fade-up" style={{ animationDelay: "0.4s" }}>
          <CardHeader>
            <CardTitle>东南亚市场费用对比</CardTitle>
            <CardDescription>基于TikTok Shop官方{DATA_VERSION_LABEL}政策（普通店，默认佣金为常见类目参考值）</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4 font-semibold">市场</th>
                    <th className="text-left py-3 px-4 font-semibold">默认佣金</th>
                    <th className="text-left py-3 px-4 font-semibold">交易手续费</th>
                    <th className="text-left py-3 px-4 font-semibold">其他比例费用</th>
                    <th className="text-left py-3 px-4 font-semibold">固定费用</th>
                    <th className="text-left py-3 px-4 font-semibold">税率</th>
                    <th className="text-left py-3 px-4 font-semibold">汇率</th>
                  </tr>
                </thead>
                <tbody>
                  {COUNTRY_LIST.map((country) => {
                    const { electronics, other } = country.commission.default;
                    const formatRates = (a: number, b: number) =>
                      a === b ? `${(a * 100).toFixed(2)}%` : `${(a * 100).toFixed(2)}% / ${(b * 100).toFixed(2)}%`;
                    return (
                      <tr key={country.code} className="border-b hover:bg-muted/50">
                        <td className="py-3 px-4 font-medium">{country.nameCN}</td>
                        <td className="py-3 px-4">
                          {formatRates(electronics, other)}
                          {country.commission.bxp && (
                            <div className="text-xs text-muted-foreground">
                              BXP {formatRates(country.commission.bxp.electronics, country.commission.bxp.other)}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4">{(country.transactionFee.rate * 100).toFixed(2)}%</td>
                        <td className="py-3 px-4 text-xs">
                          {country.percentFees.length === 0
                            ? "-"
                            : country.percentFees.map((fee) => (
                                <div key={fee.key}>
                                  {fee.label} {formatRates(fee.rate.electronics, fee.rate.other)}
                                  {fee.bxpOnly && " (仅BXP)"}
                                </div>
                              ))}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          {country.fixedFees.length === 0
                            ? "-"
                            : country.fixedFees.map((fee) => (
                                <div key={fee.key}>
                                  {fee.label} {country.currencySymbol}{fee.amount.toLocaleString()}/单
                                </div>
                              ))}
                        </td>
                        <td className="py-3 px-4">{country.vatName} {(country.vatRate * 100).toFixed(0)}%</td>
                        <td className="py-3 px-4 text-xs">1{country.currency} = ¥{country.exchangeRateToCNY.toFixed(6).replace(/0+$/, "")}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-muted-foreground mt-3">默认佣金一栏为“电子产品 / 其他品类”。</p>
          </CardContent>
        </Card>
      </main>

      {/* Footer */}
      <footer className="border-t mt-12 py-6 bg-card/30">
        <div className="container text-center text-sm text-muted-foreground">
          <p>数据来源：TikTok Shop官方商家大学 | 更新时间：{DATA_VERSION_LABEL}</p>
          <p className="mt-2">本工具仅供参考，实际费用以平台结算为准 | 汇率数据为参考值，请以实时汇率为准</p>
        </div>
      </footer>
    </div>
  );
}
