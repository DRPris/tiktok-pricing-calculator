/**
 * 分享当前计算结果
 *
 * 作用：把 snapshot 写进 URL 的 ?s=，复制到剪贴板，方便发给同事/群。
 * 参数：state.snapshot —— useCalculatorState 返回的快照函数
 * 返回值：按钮 UI
 * 使用方法：放在结果卡标题旁
 */
import { Button } from "@/components/ui/button";
import { track } from "@/lib/analytics";
import { useI18n } from "@/lib/i18n";
import { buildShareUrl, replaceShareInLocation } from "@/lib/shareState";
import { Check, Link2 } from "lucide-react";
import { useState } from "react";

export function ShareButton({
  snapshot,
  countryCode,
}: {
  snapshot: () => Record<string, unknown>;
  countryCode: string;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const onShare = async () => {
    const payload = snapshot();
    const url = buildShareUrl(window.location.pathname, payload);
    replaceShareInLocation(payload);

    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // 剪贴板被拒时退化：弹窗让用户手动复制
      window.prompt(t("common.sharePrompt"), url);
    }

    track("share_link_copied", { country: countryCode });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={onShare}>
      {copied ? <Check className="h-4 w-4 mr-1.5" /> : <Link2 className="h-4 w-4 mr-1.5" />}
      {copied ? t("common.shareCopied") : t("common.share")}
    </Button>
  );
}
