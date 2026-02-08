import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Loader2,
  Plus,
  Film,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Download,
  Trash2,
  ChevronLeft,
} from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const projectsQuery = trpc.projects.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const deleteProjectMutation = trpc.projects.delete.useMutation({
    onSuccess: () => {
      toast.success("تم حذف المشروع بنجاح");
      projectsQuery.refetch();
    },
    onError: (error) => {
      toast.error(error.message || "حدث خطأ أثناء حذف المشروع");
    },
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

  const projects = projectsQuery.data || [];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle2 className="w-5 h-5 text-green-400" />;
      case "failed":
        return <AlertCircle className="w-5 h-5 text-red-400" />;
      default:
        return <div className="w-5 h-5 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />;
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-500/10 border-green-500/50 text-green-400";
      case "failed":
        return "bg-red-500/10 border-red-500/50 text-red-400";
      case "processing":
      case "downloading":
      case "analyzing":
        return "bg-blue-500/10 border-blue-500/50 text-blue-400";
      default:
        return "bg-slate-500/10 border-slate-500/50 text-slate-400";
    }
  };

  const stats = [
    {
      label: "إجمالي المشاريع",
      value: projects.length,
      icon: Film,
      color: "text-blue-400",
    },
    {
      label: "مكتملة",
      value: projects.filter((p) => p.status === "completed").length,
      icon: CheckCircle2,
      color: "text-green-400",
    },
    {
      label: "جاري المعالجة",
      value: projects.filter((p) => ["processing", "downloading", "analyzing"].includes(p.status)).length,
      icon: Clock,
      color: "text-blue-400",
    },
    {
      label: "فشل",
      value: projects.filter((p) => p.status === "failed").length,
      icon: AlertCircle,
      color: "text-red-400",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl opacity-20" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl opacity-20" />
      </div>

      {/* Header */}
      <header className="relative border-b border-slate-700/50 backdrop-blur-md bg-slate-900/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              onClick={() => setLocation("/")}
              className="text-slate-400 hover:text-white"
            >
              <ChevronLeft className="w-4 h-4 mr-2" />
              العودة
            </Button>
            <Button
              onClick={() => setLocation("/")}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
            >
              <Plus className="w-4 h-4 mr-2" />
              مشروع جديد
            </Button>
          </div>

          <div>
            <h1 className="text-3xl font-bold">لوحة التحكم</h1>
            <p className="text-slate-400 mt-1">مرحباً بك، {user?.name}</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Stats Section */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card
                key={index}
                className="bg-slate-800/50 border-slate-700 p-6 hover:bg-slate-800/80 hover:border-cyan-500/50 transition group"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-slate-400 text-sm">{stat.label}</p>
                    <p className="text-3xl font-bold mt-2">{stat.value}</p>
                  </div>
                  <Icon className={`w-8 h-8 opacity-50 group-hover:opacity-100 transition ${stat.color}`} />
                </div>
              </Card>
            );
          })}
        </div>

        {/* Projects Section */}
        <div>
          <h2 className="text-2xl font-bold mb-6">المشاريع</h2>

          {projectsQuery.isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card
                  key={i}
                  className="bg-slate-800/50 border-slate-700 p-6 animate-pulse"
                >
                  <div className="space-y-4">
                    <div className="h-4 bg-slate-700 rounded w-1/3" />
                    <div className="h-3 bg-slate-700 rounded w-2/3" />
                    <div className="h-3 bg-slate-700 rounded w-1/2" />
                  </div>
                </Card>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <Card className="bg-slate-800/50 border-slate-700 p-12 text-center">
              <Film className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold mb-2">لا توجد مشاريع بعد</h3>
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
            <div className="space-y-4">
              {projects.map((project) => (
                <Card
                  key={project.id}
                  className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/80 hover:border-cyan-500/50 transition group overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4">
                      {/* Left Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-bold group-hover:text-cyan-400 transition truncate">
                            {project.videoTitle || "بدون عنوان"}
                          </h3>
                          <div className={`flex items-center gap-1 px-2 py-1 rounded-full border text-xs whitespace-nowrap ${getStatusColor(project.status)}`}>
                            {getStatusIcon(project.status)}
                            <span>{getStatusLabel(project.status)}</span>
                          </div>
                        </div>

                        <p className="text-slate-400 text-sm mb-3 line-clamp-2">
                          {project.videoDescription || "بدون وصف"}
                        </p>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(project.createdAt).toLocaleDateString("ar-SA")}
                          </div>

                          {project.videoDuration && (
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {Math.floor(project.videoDuration / 60)} دقيقة
                            </div>
                          )}
                        </div>

                        {project.errorMessage && (
                          <div className="mt-3 text-xs text-red-400 bg-red-400/10 border border-red-400/50 p-2 rounded">
                            {project.errorMessage}
                          </div>
                        )}
                      </div>

                      {/* Right Actions */}
                      <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setLocation(`/project/${project.id}`)}
                          className="text-slate-400 hover:text-cyan-400"
                          title="عرض التفاصيل"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-slate-400 hover:text-blue-400"
                          title="تحميل"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            if (confirm("هل تريد حذف هذا المشروع؟")) {
                              deleteProjectMutation.mutate({ projectId: project.id });
                            }
                          }}
                          className="text-slate-400 hover:text-red-400"
                          title="حذف"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Thumbnail */}
                    {project.videoThumbnailUrl && (
                      <div className="mt-4 -mx-6 -mb-6">
                        <img
                          src={project.videoThumbnailUrl}
                          alt={project.videoTitle || "thumbnail"}
                          className="w-full h-32 object-cover opacity-50 group-hover:opacity-70 transition"
                        />
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
