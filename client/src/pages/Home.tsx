import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import {
  Play,
  Sparkles,
  Zap,
  Globe,
  ArrowRight,
  Check,
  ChevronDown,
  Settings,
  LogOut,
  LayoutGrid,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  const createProjectMutation = trpc.projects.create.useMutation({
    onSuccess: (data) => {
      toast.success("تم إنشاء المشروع بنجاح!");
      setYoutubeUrl("");
      setLocation(`/project/${data.projectId}`);
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء إنشاء المشروع");
    },
  });

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeUrl.trim()) {
      toast.error("يرجى إدخال رابط فيديو YouTube");
      return;
    }
    setIsLoading(true);
    createProjectMutation.mutate({ youtubeUrl });
    setIsLoading(false);
  };

  const features = [
    {
      icon: Sparkles,
      title: "تحليل ذكي",
      description: "تحليل الترجمات بالذكاء الاصطناعي لإنشاء فصول دلالية",
    },
    {
      icon: Globe,
      title: "ترجمات ثنائية اللغة",
      description: "دعم كامل للترجمات بالعربية والإنجليزية",
    },
    {
      icon: Zap,
      title: "معالجة سريعة",
      description: "معالجة الفيديوهات بسرعة فائقة مع أفضل جودة",
    },
  ];

  const stats = [
    { label: "فيديوهات معالجة", value: "50K+" },
    { label: "ساعات فيديو", value: "100K+" },
    { label: "لغات مدعومة", value: "2+" },
    { label: "دقة معالجة", value: "99.9%" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl opacity-30 transition-transform duration-1000"
          style={{ transform: `translateY(${scrollY * 0.5}px)` }}
        />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl opacity-20" />
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl opacity-10" />
      </div>

      {/* Navigation */}
      <nav className="relative border-b border-slate-800/50 backdrop-blur-md bg-slate-950/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <Play className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              YouTube Clipper
            </span>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Button
                  variant="ghost"
                  onClick={() => setLocation("/dashboard")}
                  className="text-slate-300 hover:text-white"
                >
                  <LayoutGrid className="w-4 h-4 mr-2" />
                  لوحة التحكم
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setLocation("/settings")}
                  className="text-slate-300 hover:text-white"
                >
                  <Settings className="w-4 h-4 mr-2" />
                  الإعدادات
                </Button>
                <Button
                  variant="ghost"
                  onClick={logout}
                  className="text-slate-300 hover:text-white"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  تسجيل الخروج
                </Button>
              </>
            ) : (
              <Button
                onClick={() => (window.location.href = getLoginUrl())}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
              >
                تسجيل الدخول
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="inline-block">
                <span className="px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/50 text-blue-300 text-sm font-medium">
                  ✨ الجيل الجديد من معالجة الفيديو
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                قص فيديوهات{" "}
                <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  YouTube
                </span>{" "}
                بذكاء اصطناعي
              </h1>

              <p className="text-xl text-slate-400 leading-relaxed">
                حول فيديوهات YouTube الطويلة إلى مقاطع قصيرة احترافية مع ترجمات ثنائية اللغة وملخصات تلقائية، كل ذلك بدون تكاليف.
              </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg bg-slate-800/50 border border-slate-700 hover:border-cyan-500/50 transition"
                >
                  <p className="text-2xl font-bold text-cyan-400">{stat.value}</p>
                  <p className="text-sm text-slate-400 mt-1">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* CTA */}
            {isAuthenticated && (
              <Button
                onClick={() => {
                  const input = document.querySelector(
                    'input[placeholder*="YouTube"]'
                  ) as HTMLInputElement;
                  input?.focus();
                  input?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 py-6 text-lg"
              >
                ابدأ الآن
                <ArrowRight className="w-5 h-5 mr-2" />
              </Button>
            )}
          </div>

          {/* Right Content - Demo Card */}
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-2xl blur-3xl" />
            <Card className="relative bg-slate-800/50 border-slate-700 p-8 backdrop-blur-sm">
              <div className="space-y-6">
                <div className="flex items-center justify-center w-16 h-16 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/50 mx-auto">
                  <Play className="w-8 h-8 text-cyan-400" />
                </div>

                <h3 className="text-2xl font-bold text-center">
                  معالجة ذكية للفيديو
                </h3>

                <div className="space-y-3">
                  {[
                    "تحليل الترجمات بالذكاء الاصطناعي",
                    "إنشاء فصول دلالية تلقائية",
                    "ترجمات ثنائية اللغة",
                    "ملخصات لوسائل التواصل",
                  ].map((feature, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <Check className="w-5 h-5 text-green-400 flex-shrink-0" />
                      <span className="text-slate-300">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600">
                  شاهد العرض التوضيحي
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">المميزات الرئيسية</h2>
          <p className="text-xl text-slate-400">
            كل ما تحتاجه لمعالجة الفيديوهات بكفاءة واحترافية
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card
                key={index}
                className="group bg-slate-800/50 border-slate-700 p-8 hover:border-cyan-500/50 hover:bg-slate-800/80 transition"
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center mb-4 group-hover:from-blue-500/30 group-hover:to-cyan-500/30 transition">
                  <Icon className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                <p className="text-slate-400">{feature.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Input Section */}
      {isAuthenticated && (
        <section className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700 p-12 backdrop-blur-sm">
            <h2 className="text-3xl font-bold mb-2 text-center">
              ابدأ الآن
            </h2>
            <p className="text-slate-400 text-center mb-8">
              أدخل رابط فيديو YouTube وسنقوم بمعالجته بذكاء اصطناعي
            </p>

            <form onSubmit={handleCreateProject} className="space-y-4">
              <div className="flex gap-3">
                <Input
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  className="flex-1 bg-slate-900 border-slate-700 text-white placeholder:text-slate-600"
                />
                <Button
                  type="submit"
                  disabled={isLoading || createProjectMutation.isPending}
                  className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 px-8"
                >
                  {isLoading || createProjectMutation.isPending ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      معالجة
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Card>
        </section>
      )}

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <Card className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-blue-500/50 p-12 text-center backdrop-blur-sm">
            <h2 className="text-3xl font-bold mb-4">
              جاهز للبدء؟
            </h2>
            <p className="text-slate-300 mb-8 text-lg">
              سجل الدخول الآن واستمتع بمعالجة فيديوهات YouTube بدون تكاليف
            </p>
            <Button
              onClick={() => (window.location.href = getLoginUrl())}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 px-8 py-6 text-lg"
            >
              تسجيل الدخول
              <ArrowRight className="w-5 h-5 mr-2" />
            </Button>
          </Card>
        </section>
      )}

      {/* Footer */}
      <footer className="relative border-t border-slate-800/50 mt-20 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Play className="w-5 h-5 text-cyan-400" />
                <span className="font-bold">YouTube Clipper</span>
              </div>
              <p className="text-slate-400 text-sm">
                معالجة ذكية للفيديوهات بدون تكاليف
              </p>
            </div>

            {[
              {
                title: "المنتج",
                links: ["المميزات", "الأسعار", "الدعم"],
              },
              {
                title: "الشركة",
                links: ["حول", "المدونة", "الوظائف"],
              },
              {
                title: "قانوني",
                links: ["الخصوصية", "الشروط", "الاتصال"],
              },
            ].map((col, index) => (
              <div key={index}>
                <h4 className="font-semibold mb-4">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <a
                        href="#"
                        className="text-slate-400 hover:text-white transition text-sm"
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-800/50 pt-8 text-center text-slate-400 text-sm">
            <p>© 2026 YouTube Clipper. جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>

      {/* Scroll Indicator */}
      {scrollY < 100 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <ChevronDown className="w-6 h-6 text-cyan-400" />
        </div>
      )}
    </div>
  );
}
