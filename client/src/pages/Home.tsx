import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  Play,
  Sparkles,
  Zap,
  Globe,
  ArrowRight,
  Check,
  ChevronDown,
  Volume2,
  Subtitles,
  Download,
  Share2,
  Wand2,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function Home() {
  const [, setLocation] = useLocation();
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [scrollY, setScrollY] = useState(0);

  const createProjectMutation = trpc.projects.create.useMutation({
    onSuccess: (data) => {
      toast.success("جاري معالجة الفيديو...");
      setYoutubeUrl("");
      setLocation(`/project/${data.projectId}`);
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء معالجة الفيديو");
      setIsLoading(false);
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
  };

  const features = [
    {
      icon: Wand2,
      title: "تحليل ذكي",
      description: "AI يفهم محتوى الفيديو ويقسمه لفصول منطقية",
    },
    {
      icon: Subtitles,
      title: "ترجمات ثنائية",
      description: "عربي وإنجليزي في ملف واحد",
    },
    {
      icon: Volume2,
      title: "جودة عالية",
      description: "محافظ على جودة الفيديو الأصلية",
    },
    {
      icon: Share2,
      title: "جاهز للمشاركة",
      description: "حمّل وشارك على وسائل التواصل فوراً",
    },
  ];

  const steps = [
    {
      number: "1",
      title: "أدخل الرابط",
      description: "انسخ رابط فيديو YouTube وألصقه هنا",
    },
    {
      number: "2",
      title: "اختر الفصول",
      description: "اختر الفصول التي تريدها من القائمة",
    },
    {
      number: "3",
      title: "حمّل الآن",
      description: "حمّل الفيديوهات مع الترجمات مباشرة",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white overflow-hidden">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-gradient-to-b from-blue-500/30 to-transparent rounded-full blur-3xl opacity-40 transition-transform duration-1000"
          style={{ transform: `translateY(${scrollY * 0.3}px)` }}
        />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-t from-cyan-500/20 to-transparent rounded-full blur-3xl opacity-30" />
        <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-gradient-to-r from-purple-500/10 to-transparent rounded-full blur-3xl opacity-20" />
      </div>

      {/* Navigation */}
      <nav className="relative border-b border-slate-800/50 backdrop-blur-md bg-slate-950/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-cyan-500/50">
              <Play className="w-6 h-6 text-white" />
            </div>
            <div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                YouTube Clipper
              </span>
              <p className="text-xs text-slate-500">قص احترافي للفيديوهات</p>
            </div>
          </div>

          <Button
            onClick={() => {
              const input = document.querySelector(
                'input[placeholder*="YouTube"]'
              ) as HTMLInputElement;
              input?.focus();
              input?.scrollIntoView({ behavior: "smooth", block: "center" });
            }}
            className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 shadow-lg shadow-cyan-500/30"
          >
            ابدأ الآن
            <ArrowRight className="w-4 h-4 mr-2" />
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="inline-block">
                <span className="px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/50 text-blue-300 text-sm font-medium">
                  ✨ الطريقة الأسهل لقص الفيديوهات
                </span>
              </div>

              <h1 className="text-5xl md:text-6xl font-bold leading-tight">
                قص{" "}
                <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                  YouTube
                </span>{" "}
                بذكاء
              </h1>

              <p className="text-xl text-slate-400 leading-relaxed">
                حول فيديوهات YouTube الطويلة إلى مقاطع قصيرة احترافية مع ترجمات ثنائية اللغة في ثوانٍ معدودة
              </p>
            </div>

            {/* CTA Button */}
            <Button
              onClick={() => {
                const input = document.querySelector(
                  'input[placeholder*="YouTube"]'
                ) as HTMLInputElement;
                input?.focus();
                input?.scrollIntoView({ behavior: "smooth", block: "center" });
              }}
              className="w-full md:w-auto bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 py-6 text-lg shadow-lg shadow-cyan-500/30"
            >
              ابدأ الآن مجاناً
              <ArrowRight className="w-5 h-5 mr-2" />
            </Button>
          </div>

          {/* Right Content - Visual */}
          <div className="relative h-96 md:h-full">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-2xl blur-3xl" />
            <Card className="relative bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700 p-8 backdrop-blur-sm h-full flex flex-col justify-center items-center space-y-6">
              <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-blue-500/30 to-cyan-500/30 border border-blue-500/50 flex items-center justify-center">
                <Play className="w-10 h-10 text-cyan-400" />
              </div>

              <div className="text-center space-y-2">
                <h3 className="text-2xl font-bold">بسيط وسريع</h3>
                <p className="text-slate-400">
                  ثلاث خطوات فقط للحصول على فيديوهات احترافية
                </p>
              </div>

              <div className="space-y-3 w-full">
                {steps.map((step, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center text-sm font-bold">
                      {step.number}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{step.title}</p>
                      <p className="text-xs text-slate-400">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4">لماذا YouTube Clipper؟</h2>
          <p className="text-xl text-slate-400">
            الأداة الأذكى والأسرع لقص الفيديوهات
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card
                key={index}
                className="group bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700 p-6 hover:border-cyan-500/50 hover:bg-slate-800/80 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center mb-4 group-hover:from-blue-500/30 group-hover:to-cyan-500/30 transition">
                  <Icon className="w-6 h-6 text-cyan-400" />
                </div>
                <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                <p className="text-slate-400 text-sm">{feature.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Input Section */}
      <section className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <Card className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700 p-12 backdrop-blur-sm">
          <h2 className="text-3xl font-bold mb-2 text-center">ابدأ الآن</h2>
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
                className="flex-1 bg-slate-900 border-slate-700 text-white placeholder:text-slate-600 focus:border-cyan-500/50 focus:ring-cyan-500/20"
              />
              <Button
                type="submit"
                disabled={isLoading || createProjectMutation.isPending}
                className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 px-8 shadow-lg shadow-cyan-500/30"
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

      {/* Ad Section - Smart Placement */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-r from-slate-800/50 to-slate-900/50 border border-slate-700 rounded-2xl p-8 text-center">
          <p className="text-slate-400 text-sm mb-4">الإعلانات تساعدنا على تقديم الخدمة مجاناً</p>
          <div
            id="ad-container"
            className="bg-slate-900/50 rounded-lg p-4 min-h-[100px] flex items-center justify-center"
          >
            <p className="text-slate-500 text-sm">منطقة الإعلانات</p>
          </div>
        </div>
      </section>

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
                أداة احترافية لقص الفيديوهات بذكاء اصطناعي
              </p>
            </div>

            {[
              {
                title: "المنتج",
                links: ["الميزات", "كيفية الاستخدام", "الدعم"],
              },
              {
                title: "الشركة",
                links: ["حول", "المدونة", "التواصل"],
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
