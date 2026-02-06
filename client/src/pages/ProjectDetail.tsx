import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, ChevronLeft, CheckCircle2, Circle, AlertCircle } from "lucide-react";
import { useState } from "react";

export default function ProjectDetail() {
  const { projectId } = useParams<{ projectId: string }>();
  const [, setLocation] = useLocation();
  const [selectedChapters, setSelectedChapters] = useState<Set<number>>(new Set());

  const projectQuery = trpc.projects.getById.useQuery({
    projectId: parseInt(projectId || "0"),
  });

  const chaptersQuery = trpc.chapters.list.useQuery({
    projectId: parseInt(projectId || "0"),
  });

  const updateSelectionMutation = trpc.chapters.updateSelection.useMutation();

  if (projectQuery.isLoading || chaptersQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800">
        <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
      </div>
    );
  }

  const project = projectQuery.data;
  const chapters = chaptersQuery.data || [];

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Button
            variant="ghost"
            onClick={() => setLocation("/dashboard")}
            className="mb-4"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            العودة
          </Button>
          <Card className="bg-slate-800 border-slate-700 p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <p className="text-slate-300">لم يتم العثور على المشروع</p>
          </Card>
        </div>
      </div>
    );
  }

  const toggleChapter = (chapterId: number) => {
    const newSelected = new Set(selectedChapters);
    if (newSelected.has(chapterId)) {
      newSelected.delete(chapterId);
    } else {
      newSelected.add(chapterId);
    }
    setSelectedChapters(newSelected);
    updateSelectionMutation.mutate({
      chapterId,
      selected: newSelected.has(chapterId),
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-400";
      case "processing":
        return "text-blue-400";
      case "failed":
        return "text-red-400";
      default:
        return "text-slate-400";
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
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Button
            variant="ghost"
            onClick={() => setLocation("/dashboard")}
            className="mb-4"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            العودة
          </Button>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">{project.videoTitle || "مشروع جديد"}</h1>
            <div className="flex items-center gap-4 text-sm">
              <span className={`${getStatusColor(project.status)}`}>
                {getStatusLabel(project.status)}
              </span>
              <span className="text-slate-400">
                {new Date(project.createdAt).toLocaleDateString("ar-SA")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Video Info */}
          <div className="lg:col-span-1">
            <Card className="bg-slate-800/50 border-slate-700 overflow-hidden">
              {project.videoThumbnailUrl && (
                <img
                  src={project.videoThumbnailUrl}
                  alt={project.videoTitle || "thumbnail"}
                  className="w-full h-40 object-cover"
                />
              )}
              <div className="p-4 space-y-4">
                <div>
                  <p className="text-xs text-slate-400 mb-1">المدة</p>
                  <p className="text-lg font-semibold">
                    {Math.floor((project.videoDuration || 0) / 60)} دقيقة
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 mb-1">رابط الفيديو</p>
                  <a
                    href={project.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 text-sm truncate"
                  >
                    فتح في YouTube
                  </a>
                </div>
              </div>
            </Card>
          </div>

          {/* Chapters List */}
          <div className="lg:col-span-2">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">الفصول المقترحة</h2>
                <span className="text-sm text-slate-400">
                  {selectedChapters.size} من {chapters.length} مختار
                </span>
              </div>

              {chapters.length === 0 ? (
                <Card className="bg-slate-800/50 border-slate-700 p-8 text-center">
                  <p className="text-slate-400">
                    لم يتم تحليل الفصول بعد. يرجى الانتظار...
                  </p>
                </Card>
              ) : (
                <div className="space-y-3">
                  {chapters.map((chapter) => (
                    <Card
                      key={chapter.id}
                      className={`bg-slate-800/50 border-slate-700 p-4 cursor-pointer transition-all ${
                        selectedChapters.has(chapter.id)
                          ? "border-blue-500 bg-slate-800"
                          : "hover:bg-slate-800/70"
                      }`}
                      onClick={() => toggleChapter(chapter.id)}
                    >
                      <div className="flex gap-4">
                        <div className="flex-shrink-0 mt-1">
                          {selectedChapters.has(chapter.id) ? (
                            <CheckCircle2 className="w-5 h-5 text-blue-400" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-600" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-white">
                            {chapter.title}
                          </h3>
                          <p className="text-sm text-slate-400 mt-1">
                            {chapter.description || "بدون وصف"}
                          </p>
                          <div className="flex gap-4 mt-2 text-xs text-slate-500">
                            <span>
                              {Math.floor(chapter.startTime / 60)}:
                              {String(chapter.startTime % 60).padStart(2, "0")}
                            </span>
                            <span>-</span>
                            <span>
                              {Math.floor(chapter.endTime / 60)}:
                              {String(chapter.endTime % 60).padStart(2, "0")}
                            </span>
                            <span>
                              ({Math.floor((chapter.endTime - chapter.startTime) / 60)} دقيقة)
                            </span>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {chapters.length > 0 && (
                <Button
                  className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
                  disabled={selectedChapters.size === 0}
                >
                  ابدأ المعالجة ({selectedChapters.size} فصول)
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
