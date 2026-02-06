import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Loader2, Play, Zap, Sparkles, Film, Globe } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [, setLocation] = useLocation();

  const createProjectMutation = trpc.projects.create.useMutation({
    onSuccess: (data) => {
      setLocation(`/project/${data.projectId}`);
    },
    onError: (error) => {
      console.error("Failed to create project:", error);
      alert("فشل في إنشاء المشروع. يرجى المحاولة مرة أخرى.");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!youtubeUrl.trim()) {
      alert("يرجى إدخال رابط فيديو YouTube");
      return;
    }

    setIsSubmitting(true);
    try {
      await createProjectMutation.mutateAsync({ youtubeUrl });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Navigation */}
      <nav className="border-b border-slate-700/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Film className="w-8 h-8 text-blue-400" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              YouTube Clipper
            </h1>
          </div>
          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-300">{user?.name}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation("/settings")}
              >
                ⚙️ الإعدادات
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLocation("/dashboard")}
              >
                لوحة التحكم
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              onClick={() => (window.location.href = getLoginUrl())}
            >
              تسجيل الدخول
            </Button>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-5xl font-bold leading-tight">
                قص فيديوهات YouTube بذكاء اصطناعي
              </h2>
              <p className="text-xl text-slate-300">
                حول فيديوهات YouTube الطويلة إلى فصول قصيرة احترافية مع ترجمات ثنائية اللغة وملخصات وسائل التواصل الاجتماعي
              </p>
            </div>

            {isAuthenticated ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-300">
                    رابط فيديو YouTube
                  </label>
                  <Input
                    type="url"
                    placeholder="https://youtube.com/watch?v=..."
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    disabled={isSubmitting}
                    className="bg-slate-800 border-slate-700 text-white placeholder:text-slate-500"
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting || !youtubeUrl.trim()}
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      جاري المعالجة...
                    </>
                  ) : (
                    <>
                      <Zap className="w-4 h-4 mr-2" />
                      ابدأ الآن
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <Button
                size="lg"
                onClick={() => (window.location.href = getLoginUrl())}
                className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
              >
                <Play className="w-4 h-4 mr-2" />
                تسجيل الدخول للبدء
              </Button>
            )}
          </div>

          {/* Right Features */}
          <div className="space-y-4">
            <div className="grid gap-4">
              {[
                {
                  icon: Sparkles,
                  title: "تحليل ذكي",
                  description: "تقسيم تلقائي إلى فصول دلالية بناءً على محتوى الفيديو",
                },
                {
                  icon: Globe,
                  title: "ترجمات ثنائية",
                  description: "ترجمة دفعية سريعة مع دمج الإنجليزية والعربية",
                },
                {
                  icon: Film,
                  title: "قص احترافي",
                  description: "قص دقيق للفيديو مع حرق الترجمات",
                },
                {
                  icon: Zap,
                  title: "ملخصات تلقائية",
                  description: "محتوى مخصص لكل منصة تواصل اجتماعي",
                },
              ].map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <Card
                    key={idx}
                    className="bg-slate-800/50 border-slate-700 p-4 hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex gap-4">
                      <Icon className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
                      <div>
                        <h3 className="font-semibold text-white">
                          {feature.title}
                        </h3>
                        <p className="text-sm text-slate-400">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="border-t border-slate-700/50 bg-slate-800/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            {[
              { number: "95%", label: "تقليل استدعاءات API" },
              { number: "2-5 دقائق", label: "طول الفصل الأمثل" },
              { number: "4 منصات", label: "ملخصات وسائل التواصل" },
            ].map((stat, idx) => (
              <div key={idx}>
                <div className="text-3xl font-bold text-blue-400">
                  {stat.number}
                </div>
                <div className="text-slate-400 mt-2">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-700/50 bg-slate-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-slate-400 text-sm">
          <p>© 2026 YouTube Clipper. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </div>
  );
}
