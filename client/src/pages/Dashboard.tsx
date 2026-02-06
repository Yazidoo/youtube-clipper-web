import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, Plus, Film, Calendar, Clock, CheckCircle2, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const projectsQuery = trpc.projects.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <Card className="bg-slate-800 border-slate-700 p-8 text-center">
          <p className="text-slate-300 mb-4">يرجى تسجيل الدخول للوصول إلى لوحة التحكم</p>
          <Button onClick={() => setLocation("/")}>العودة للرئيسية</Button>
        </Card>
      </div>
    );
  }

  if (projectsQuery.isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
      </div>
    );
  }

  const projects = projectsQuery.data || [];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case "failed":
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      default:
        return <Clock className="w-5 h-5 text-blue-400" />;
    }
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: "قيد الانتظار",
      downloading: "جاري التحميل",
      analyzing: "جاري التحليل",
      processing: "جاري المعالجة",
      completed: "مكتمل",
      failed: "فشل",
    };
    return labels[status] || status;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      {/* Header */}
      <div className="border-b border-slate-700/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">لوحة التحكم</h1>
              <p className="text-slate-400 mt-1">مرحباً بك، {user?.name}</p>
            </div>
            <Button
              onClick={() => setLocation("/")}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              مشروع جديد
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {projects.length === 0 ? (
          <Card className="bg-slate-800/50 border-slate-700 p-12 text-center">
            <Film className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-slate-300 mb-2">
              لا توجد مشاريع بعد
            </h2>
            <p className="text-slate-400 mb-6">
              ابدأ بإنشاء مشروع جديد لقص فيديوهات YouTube
            </p>
            <Button
              onClick={() => setLocation("/")}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              إنشاء مشروع جديد
            </Button>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Card
                key={project.id}
                className="bg-slate-800/50 border-slate-700 overflow-hidden hover:border-slate-600 transition-colors cursor-pointer"
                onClick={() => setLocation(`/project/${project.id}`)}
              >
                {project.videoThumbnailUrl && (
                  <img
                    src={project.videoThumbnailUrl}
                    alt={project.videoTitle || "thumbnail"}
                    className="w-full h-32 object-cover"
                  />
                )}
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-semibold text-white truncate">
                      {project.videoTitle || "بدون عنوان"}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {project.videoDescription || "بدون وصف"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {getStatusIcon(project.status)}
                    <span className="text-sm text-slate-300">
                      {getStatusLabel(project.status)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Calendar className="w-4 h-4" />
                    {new Date(project.createdAt).toLocaleDateString("ar-SA")}
                  </div>

                  {project.videoDuration && (
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Clock className="w-4 h-4" />
                      {Math.floor(project.videoDuration / 60)} دقيقة
                    </div>
                  )}

                  {project.errorMessage && (
                    <div className="text-xs text-red-400 bg-red-400/10 p-2 rounded">
                      {project.errorMessage}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
