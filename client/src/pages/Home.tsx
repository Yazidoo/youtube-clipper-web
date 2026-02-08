import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";
import {
  Play,
  Zap,
  Globe,
  Sparkles,
  ArrowRight,
  Settings,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  Check,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [videoUrl, setVideoUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const createProjectMutation = trpc.projects.create.useMutation({
    onSuccess: (data) => {
      toast.success("تم إنشاء المشروع بنجاح!");
      setLocation(`/project/${data.id}`);
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء إنشاء المشروع");
    },
  });

  const handleCreateProject = async () => {
    if (!videoUrl.trim()) {
      toast.error("يرجى إدخال رابط الفيديو");
      return;
    }

    setIsLoading(true);
    try {
      await createProjectMutation.mutateAsync({
        youtubeUrl: videoUrl,
        title: "مشروع جديد",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setMobileMenuOpen(false);
  };

  const features = [
    {
      icon: Zap,
      title: "تحليل ذكي",
      description: "استخدام الذكاء الاصطناعي لتحليل الترجمات وتقسيم الفصول تلقائياً",
    },
    {
      icon: Globe,
      title: "ترجمات ثنائية اللغة",
      description: "ترجمة احترافية بين الإنجليزية والعربية مع معالجة دفعية",
    },
    {
      icon: Sparkles,
      title: "ملخصات وسائل التواصل",
      description: "توليد ملخصات احترافية لـ TikTok و Instagram و Twitter",
    },
    {
      icon: Play,
      title: "معالجة فيديو احترافية",
      description: "قص الفيديوهات بدقة وحرق الترجمات باستخدام FFmpeg",
    },
  ];

  const stats = [
    { label: "مشاريع معالجة", value: "1000+" },
    { label: "ساعات فيديو", value: "50K+" },
    { label: "لغات مدعومة", value: "2" },
    { label: "دقة المعالجة", value: "99.9%" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white overflow-hidden">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl opacity-20" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl opacity-20" />
      </div>

      {/* Header Navigation */}
      <header className="relative border-b border-slate-700/50 backdrop-blur-md bg-slate-900/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                <Play className="w-6 h-6" fill="white" />
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                YouTube Clipper
              </h1>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              {isAuthenticated ? (
                <div className="flex items-center gap-4">
                  <span className="text-sm text-slate-300">{user?.name}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setLocation("/settings")}
                    className="text-slate-300 hover:text-white"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    الإعدادات
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setLocation("/dashboard")}
                    className="text-slate-300 hover:text-white"
                  >
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    لوحة التحكم
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="text-slate-300 hover:text-red-400"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    تسجيل الخروج
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => (window.location.href = getLoginUrl())}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                >
                  تسجيل الدخول
                </Button>
              )}
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-slate-700 rounded-lg transition"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <nav className="md:hidden mt-4 pt-4 border-t border-slate-700 space-y-2">
              {isAuthenticated ? (
                <>
                  <div className="px-4 py-2 text-sm text-slate-400">
                    {user?.name}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setLocation("/settings");
                      setMobileMenuOpen(false);
                    }}
                    className="w-full justify-start text-slate-300"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    الإعدادات
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setLocation("/dashboard");
                      setMobileMenuOpen(false);
                    }}
                    className="w-full justify-start text-slate-300"
                  >
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    لوحة التحكم
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="w-full justify-start text-red-400"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    تسجيل الخروج
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => {
                    window.location.href = getLoginUrl();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-500"
                >
                  تسجيل الدخول
                </Button>
              )}
            </nav>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                  قص فيديوهات YouTube
                  <br />
                  <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                    بذكاء اصطناعي
                  </span>
                </h2>
                <p className="text-lg text-slate-400 leading-relaxed">
                  حول فيديوهات YouTube الطويلة إلى مقاطع قصيرة احترافية مع ترجمات ثنائية اللغة
                  وملخصات لوسائل التواصل الاجتماعي، كل ذلك بدون تكاليف!
                </p>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-4">
                {stats.map((stat, index) => (
                  <div
                    key={index}
                    className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 hover:bg-slate-800/80 transition"
                  >
                    <div className="text-2xl font-bold text-cyan-400">
                      {stat.value}
                    </div>
                    <div className="text-sm text-slate-400">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Content - Upload Form */}
            {isAuthenticated ? (
              <div className="space-y-6">
                <Card className="bg-slate-800/50 border-slate-700 p-8 backdrop-blur">
                  <h3 className="text-2xl font-bold mb-6">ابدأ الآن</h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        رابط فيديو YouTube
                      </label>
                      <Input
                        type="text"
                        placeholder="https://www.youtube.com/watch?v=..."
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === "Enter") handleCreateProject();
                        }}
                        className="bg-slate-900 border-slate-600 text-white placeholder:text-slate-600 focus:border-cyan-500"
                      />
                    </div>

                    <Button
                      onClick={handleCreateProject}
                      disabled={isLoading || !videoUrl.trim()}
                      className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50"
                      size="lg"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                          جاري المعالجة...
                        </>
                      ) : (
                        <>
                          <ArrowRight className="w-4 h-4 mr-2" />
                          معالجة الفيديو
                        </>
                      )}
                    </Button>
                  </div>

                  {/* Features List */}
                  <div className="mt-8 pt-8 border-t border-slate-700 space-y-3">
                    {[
                      "تحليل ذكي للترجمات",
                      "ترجمات ثنائية اللغة",
                      "ملخصات وسائل التواصل",
                    ].map((feature, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <Check className="w-5 h-5 text-cyan-400 flex-shrink-0" />
                        <span className="text-slate-300">{feature}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Free Badge */}
                <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/50 rounded-lg p-4 text-center">
                  <p className="text-sm text-green-300">
                    ✨ مجاني تماماً - بدون تكاليف خفية
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <Card className="bg-slate-800/50 border-slate-700 p-8 backdrop-blur text-center">
                  <h3 className="text-2xl font-bold mb-4">
                    سجل الدخول للبدء
                  </h3>
                  <p className="text-slate-400 mb-6">
                    قم بتسجيل الدخول لاستخدام جميع الميزات المتقدمة
                  </p>
                  <Button
                    onClick={() => (window.location.href = getLoginUrl())}
                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                    size="lg"
                  >
                    تسجيل الدخول
                  </Button>
                </Card>
              </div>
            )}
          </div>
        </section>

        {/* Features Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              الميزات الرئيسية
            </h2>
            <p className="text-lg text-slate-400">
              كل ما تحتاجه لمعالجة الفيديوهات بكفاءة
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card
                  key={index}
                  className="bg-slate-800/50 border-slate-700 p-6 hover:bg-slate-800/80 hover:border-cyan-500/50 transition group"
                >
                  <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center mb-4 group-hover:from-blue-500/30 group-hover:to-cyan-500/30 transition">
                    <Icon className="w-6 h-6 text-cyan-400" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                  <p className="text-slate-400 text-sm">{feature.description}</p>
                </Card>
              );
            })}
          </div>
        </section>

        {/* CTA Section */}
        {!isAuthenticated && (
          <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
            <Card className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/50 p-12 text-center">
              <h2 className="text-3xl font-bold mb-4">جاهز للبدء؟</h2>
              <p className="text-lg text-slate-300 mb-8">
                انضم إلى آلاف المستخدمين الذين يستخدمون YouTube Clipper لمعالجة
                فيديوهاتهم
              </p>
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 px-8 py-3 text-lg"
              >
                تسجيل الدخول الآن
              </Button>
            </Card>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-700/50 bg-slate-900/50 backdrop-blur-md mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-bold mb-4">عن التطبيق</h3>
              <p className="text-sm text-slate-400">
                أداة احترافية لمعالجة فيديوهات YouTube بالذكاء الاصطناعي
              </p>
            </div>
            <div>
              <h3 className="font-bold mb-4">الميزات</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>تحليل ذكي</li>
                <li>ترجمات ثنائية اللغة</li>
                <li>ملخصات وسائل التواصل</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4">السياسات</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>سياسة الخصوصية</li>
                <li>شروط الاستخدام</li>
                <li>الدعم</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-4">التواصل</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>البريد الإلكتروني</li>
                <li>وسائل التواصل</li>
                <li>GitHub</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-700 pt-8 text-center text-sm text-slate-400">
            <p>© 2026 YouTube Clipper. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
