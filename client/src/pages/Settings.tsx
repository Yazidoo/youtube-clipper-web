import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import {
  ChevronLeft,
  Save,
  AlertCircle,
  CheckCircle2,
  Info,
  Copy,
  Eye,
  EyeOff,
  Shield,
  Zap,
} from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Settings() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [settings, setSettings] = useState({
    geminiApiKey: localStorage.getItem("GOOGLE_GEMINI_API_KEY") || "",
    supabaseUrl: localStorage.getItem("SUPABASE_URL") || "",
    supabaseAnonKey: localStorage.getItem("SUPABASE_ANON_KEY") || "",
  });
  const [saved, setSaved] = useState(false);
  const [showKeys, setShowKeys] = useState({
    gemini: false,
    supabase: false,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 flex items-center justify-center">
        <Card className="bg-slate-800 border-slate-700 p-8 text-center">
          <p className="text-slate-300 mb-4">يرجى تسجيل الدخول</p>
          <Button onClick={() => setLocation("/")}>العودة</Button>
        </Card>
      </div>
    );
  }

  const handleSave = () => {
    localStorage.setItem("GOOGLE_GEMINI_API_KEY", settings.geminiApiKey);
    localStorage.setItem("SUPABASE_URL", settings.supabaseUrl);
    localStorage.setItem("SUPABASE_ANON_KEY", settings.supabaseAnonKey);
    setSaved(true);
    toast.success("تم حفظ الإعدادات بنجاح!");
    setTimeout(() => setSaved(false), 3000);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("تم النسخ!");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl opacity-20" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl opacity-20" />
      </div>

      {/* Header */}
      <header className="relative border-b border-slate-800/50 backdrop-blur-md bg-slate-950/50 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Button
            variant="ghost"
            onClick={() => setLocation("/dashboard")}
            className="mb-4 text-slate-400 hover:text-white"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            العودة
          </Button>
          <h1 className="text-3xl font-bold">الإعدادات</h1>
          <p className="text-slate-400 mt-1">أدخل مفاتيح API المجانية الخاصة بك</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-6">
          {/* Success Message */}
          {saved && (
            <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/50 p-4 flex items-center gap-3 animate-in">
              <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
              <p className="text-green-300">تم حفظ الإعدادات بنجاح!</p>
            </Card>
          )}

          {/* Google Gemini API */}
          <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700 p-8 hover:border-cyan-500/50 transition-all duration-300">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center flex-shrink-0 border border-blue-500/50">
                  <Zap className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Google Gemini API</h2>
                  <p className="text-slate-400 text-sm mt-1">
                    مجاني تماماً - 60 استدعاء في الدقيقة
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/50 p-4 rounded-lg space-y-3 text-sm border border-slate-700">
                <p className="text-slate-300 font-semibold flex items-center gap-2">
                  <Info className="w-4 h-4 text-blue-400" />
                  الخطوات:
                </p>
                <ol className="list-decimal list-inside space-y-2 text-slate-400 ml-2">
                  <li>
                    اذهب إلى{" "}
                    <a
                      href="https://ai.google.dev"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 underline"
                    >
                      ai.google.dev
                    </a>
                  </li>
                  <li>انقر على "Get API Key"</li>
                  <li>اختر "Create API key in new project"</li>
                  <li>انسخ المفتاح والصقه أدناه</li>
                </ol>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Google Gemini API Key
                </label>
                <div className="relative">
                  <Input
                    type={showKeys.gemini ? "text" : "password"}
                    placeholder="AIzaSy..."
                    value={settings.geminiApiKey}
                    onChange={(e) =>
                      setSettings({ ...settings, geminiApiKey: e.target.value })
                    }
                    className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-600 pr-10 focus:border-cyan-500/50"
                  />
                  <button
                    onClick={() =>
                      setShowKeys({ ...showKeys, gemini: !showKeys.gemini })
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300 transition"
                  >
                    {showKeys.gemini ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {settings.geminiApiKey && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(settings.geminiApiKey)}
                    className="mt-2 text-slate-400 hover:text-slate-300"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    نسخ
                  </Button>
                )}
              </div>
            </div>
          </Card>

          {/* Supabase Storage */}
          <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700 p-8 hover:border-cyan-500/50 transition-all duration-300">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-emerald-500/20 to-teal-500/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/50">
                  <Shield className="w-6 h-6 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Supabase Storage</h2>
                  <p className="text-slate-400 text-sm mt-1">
                    مجاني - 1 GB تخزين + نطاق ترددي غير محدود
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/50 p-4 rounded-lg space-y-3 text-sm border border-slate-700">
                <p className="text-slate-300 font-semibold flex items-center gap-2">
                  <Info className="w-4 h-4 text-emerald-400" />
                  الخطوات:
                </p>
                <ol className="list-decimal list-inside space-y-2 text-slate-400 ml-2">
                  <li>
                    اذهب إلى{" "}
                    <a
                      href="https://supabase.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300 underline"
                    >
                      supabase.com
                    </a>
                  </li>
                  <li>أنشئ حساب مجاني</li>
                  <li>أنشئ مشروع جديد</li>
                  <li>انسخ URL و Anon Key من إعدادات المشروع</li>
                </ol>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Supabase Project URL
                  </label>
                  <div className="relative">
                    <Input
                      type="text"
                      placeholder="https://xxxxx.supabase.co"
                      value={settings.supabaseUrl}
                      onChange={(e) =>
                        setSettings({ ...settings, supabaseUrl: e.target.value })
                      }
                      className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-600 pr-10 focus:border-cyan-500/50"
                    />
                    {settings.supabaseUrl && (
                      <button
                        onClick={() => copyToClipboard(settings.supabaseUrl)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300 transition"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Supabase Anon Key
                  </label>
                  <div className="relative">
                    <Input
                      type={showKeys.supabase ? "text" : "password"}
                      placeholder="eyJhbGc..."
                      value={settings.supabaseAnonKey}
                      onChange={(e) =>
                        setSettings({
                          ...settings,
                          supabaseAnonKey: e.target.value,
                        })
                      }
                      className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-600 pr-10 focus:border-cyan-500/50"
                    />
                    <button
                      onClick={() =>
                        setShowKeys({
                          ...showKeys,
                          supabase: !showKeys.supabase,
                        })
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300 transition"
                    >
                      {showKeys.supabase ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  {settings.supabaseAnonKey && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(settings.supabaseAnonKey)}
                      className="mt-2 text-slate-400 hover:text-slate-300"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      نسخ
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* Free Tier Benefits */}
          <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/50 p-6">
            <h3 className="font-bold text-white mb-4 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-400" />
              المزايا المجانية
            </h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                Google Gemini: 60 استدعاء/دقيقة (كافي للمشروع)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                Supabase: 1 GB تخزين + نطاق ترددي غير محدود
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                yt-dlp: مجاني تماماً لتحميل الفيديوهات
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                FFmpeg: مجاني تماماً لمعالجة الفيديو
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0" />
                Netlify: استضافة مجانية للموقع
              </li>
            </ul>
          </Card>

          {/* Save Button */}
          <Button
            onClick={handleSave}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 py-6 text-lg font-semibold"
            size="lg"
          >
            <Save className="w-4 h-4 mr-2" />
            حفظ الإعدادات
          </Button>

          {/* Security Warning */}
          <Card className="bg-yellow-500/10 border-yellow-500/50 p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-yellow-300">
              <p className="font-semibold mb-1">⚠️ تحذير أمان:</p>
              <p>
                لا تشارك مفاتيح API الخاصة بك مع أحد. يتم حفظها محلياً في متصفحك فقط.
              </p>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
