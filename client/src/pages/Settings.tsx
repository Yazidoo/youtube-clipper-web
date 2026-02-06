import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { ChevronLeft, Save, AlertCircle, CheckCircle2, Info } from "lucide-react";
import { useLocation } from "wouter";

export default function Settings() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [settings, setSettings] = useState({
    geminiApiKey: localStorage.getItem("GOOGLE_GEMINI_API_KEY") || "",
    supabaseUrl: localStorage.getItem("SUPABASE_URL") || "",
    supabaseAnonKey: localStorage.getItem("SUPABASE_ANON_KEY") || "",
  });
  const [saved, setSaved] = useState(false);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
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
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      {/* Header */}
      <div className="border-b border-slate-700/50 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Button
            variant="ghost"
            onClick={() => setLocation("/dashboard")}
            className="mb-4"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            العودة
          </Button>
          <h1 className="text-3xl font-bold">الإعدادات</h1>
          <p className="text-slate-400 mt-1">أدخل مفاتيح API المجانية الخاصة بك</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          {/* Success Message */}
          {saved && (
            <Card className="bg-green-500/10 border-green-500/50 p-4 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
              <p className="text-green-300">تم حفظ الإعدادات بنجاح!</p>
            </Card>
          )}

          {/* Google Gemini API */}
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" />
                <div>
                  <h2 className="text-xl font-bold text-white">Google Gemini API</h2>
                  <p className="text-slate-400 text-sm mt-1">
                    مجاني تماماً - 60 استدعاء في الدقيقة
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/50 p-4 rounded-lg space-y-3 text-sm">
                <p className="text-slate-300">
                  <strong>الخطوات:</strong>
                </p>
                <ol className="list-decimal list-inside space-y-2 text-slate-400">
                  <li>اذهب إلى <a href="https://ai.google.dev" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">ai.google.dev</a></li>
                  <li>انقر على "Get API Key"</li>
                  <li>اختر "Create API key in new project"</li>
                  <li>انسخ المفتاح والصقه أدناه</li>
                </ol>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Google Gemini API Key
                </label>
                <Input
                  type="password"
                  placeholder="AIzaSy..."
                  value={settings.geminiApiKey}
                  onChange={(e) =>
                    setSettings({ ...settings, geminiApiKey: e.target.value })
                  }
                  className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-600"
                />
              </div>
            </div>
          </Card>

          {/* Supabase Storage */}
          <Card className="bg-slate-800/50 border-slate-700 p-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-400 mt-1 flex-shrink-0" />
                <div>
                  <h2 className="text-xl font-bold text-white">Supabase Storage</h2>
                  <p className="text-slate-400 text-sm mt-1">
                    مجاني - 1 GB تخزين + نطاق ترددي غير محدود
                  </p>
                </div>
              </div>

              <div className="bg-slate-900/50 p-4 rounded-lg space-y-3 text-sm">
                <p className="text-slate-300">
                  <strong>الخطوات:</strong>
                </p>
                <ol className="list-decimal list-inside space-y-2 text-slate-400">
                  <li>اذهب إلى <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">supabase.com</a></li>
                  <li>أنشئ حساب مجاني</li>
                  <li>أنشئ مشروع جديد</li>
                  <li>انسخ URL و Anon Key من إعدادات المشروع</li>
                </ol>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Supabase Project URL
                  </label>
                  <Input
                    type="text"
                    placeholder="https://xxxxx.supabase.co"
                    value={settings.supabaseUrl}
                    onChange={(e) =>
                      setSettings({ ...settings, supabaseUrl: e.target.value })
                    }
                    className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Supabase Anon Key
                  </label>
                  <Input
                    type="password"
                    placeholder="eyJhbGc..."
                    value={settings.supabaseAnonKey}
                    onChange={(e) =>
                      setSettings({ ...settings, supabaseAnonKey: e.target.value })
                    }
                    className="bg-slate-900 border-slate-700 text-white placeholder:text-slate-600"
                  />
                </div>
              </div>
            </div>
          </Card>

          {/* Free Tier Benefits */}
          <Card className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-blue-500/50 p-6">
            <h3 className="font-bold text-white mb-3">✨ المزايا المجانية</h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>✓ Google Gemini: 60 استدعاء/دقيقة (كافي للمشروع)</li>
              <li>✓ Supabase: 1 GB تخزين + نطاق ترددي غير محدود</li>
              <li>✓ yt-dlp: مجاني تماماً لتحميل الفيديوهات</li>
              <li>✓ FFmpeg: مجاني تماماً لمعالجة الفيديو</li>
              <li>✓ Netlify: استضافة مجانية للموقع</li>
            </ul>
          </Card>

          {/* Save Button */}
          <Button
            onClick={handleSave}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
            size="lg"
          >
            <Save className="w-4 h-4 mr-2" />
            حفظ الإعدادات
          </Button>

          {/* Warning */}
          <Card className="bg-yellow-500/10 border-yellow-500/50 p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-yellow-300">
              <p className="font-semibold mb-1">تحذير أمان:</p>
              <p>لا تشارك مفاتيح API الخاصة بك مع أحد. يتم حفظها محلياً في متصفحك فقط.</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
