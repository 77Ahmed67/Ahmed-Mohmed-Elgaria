import React, { useState } from "react";
import { Check, Copy, Download, ExternalLink, Smartphone, WifiOff, X } from "lucide-react";
import { useOnlineStatus, usePWAInstall } from "../hooks/usePWAInstall";

export const PWAInstallButton: React.FC<{
  variant?: "hero" | "compact" | "menu";
}> = ({ variant = "compact" }) => {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleAction = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) return;
    }
    setShowGuide(true);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const buttonClasses =
    variant === "hero"
      ? "w-full sm:w-auto py-3 px-5 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-black text-sm shadow-lg shadow-emerald-500/10 transition flex items-center justify-center gap-2 cursor-pointer"
      : variant === "menu"
      ? "w-full py-3 rounded-xl border border-emerald-400/35 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-bold flex items-center justify-center gap-2 cursor-pointer transition"
      : "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-black transition cursor-pointer";

  return (
    <>
      <button onClick={handleAction} className={buttonClasses} type="button">
        <Download className="w-4 h-4 shrink-0" />
        <span>{isInstallable ? "تثبيت التطبيق" : "تنزيل التطبيق"}</span>
      </button>

      {showGuide && (
        <div
          dir="rtl"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
        >
          <div className="w-full max-w-md rounded-3xl border border-emerald-400/30 bg-slate-950 p-6 shadow-2xl space-y-4 text-right">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">تثبيت أبطال الأفنجرز 3D</h3>
                  <p className="text-xs text-slate-400">تشغيل كتطبيق مستقل ودعم اللعب بدون إنترنت</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
                <p className="font-bold text-emerald-300">خطوات التثبيت على آيفون وآيباد (Safari):</p>
                <p>1. اضغط على زر <strong>المشاركة (Share)</strong> في شريط المتصفح.</p>
                <p>2. مرر للأسفل واختر <strong>إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.</p>
                <p>3. اضغط <strong>إضافة (Add)</strong> لتظهر اللعبة على شاشتك الرئيسية.</p>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2 text-xs sm:text-sm text-slate-200 leading-relaxed">
                <p className="font-bold text-emerald-300">خطوات التثبيت على الأندرويد والكمبيوتر:</p>
                {isInIframe && (
                  <p className="text-amber-300 font-semibold">
                    أنت تتصفح اللعبة داخل نافذة المعاينة؛ افتحها في نافذة متصفح مستقلة ليظهر زر التثبيت المباشر.
                  </p>
                )}
                <p>1. في متصفح Chrome أو Edge اضغط على أيقونة <strong>التثبيت</strong> في شريط العنوان أو قائمة <strong>⋮</strong>.</p>
                <p>2. اختر <strong>تثبيت التطبيق (Install App)</strong> أو <strong>الإضافة إلى الشاشة الرئيسية</strong>.</p>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={typeof window !== "undefined" ? window.location.href : "/"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-l from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs sm:text-sm font-black flex items-center justify-center gap-2 transition"
              >
                <ExternalLink className="w-4 h-4" />
                <span>فتح في نافذة مستقلة</span>
              </a>
              <button
                type="button"
                onClick={handleCopyLink}
                className="py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? "تم النسخ" : "نسخ الرابط"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      dir="rtl"
      className="fixed bottom-4 left-4 z-[90] flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/90 px-3.5 py-2 text-xs font-black text-slate-950 shadow-lg backdrop-blur-sm"
    >
      <WifiOff className="w-4 h-4 shrink-0" />
      <span>وضع عدم الاتصال — يتم استخدام البيانات المحفوظة</span>
    </div>
  );
};
