import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import {
  ChevronLeft,
  Play,
  Download,
  Copy,
  CheckCircle2,
  Clock,
  Volume2,
  Subtitles,
  Loader,
} from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function ProcessVideo() {
  const { projectId } = useParams<{ projectId: string }>();
  const [, setLocation] = useLocation();
  const [selectedChapters, setSelectedChapters] = useState<number[]>([]);

  const { data: project, isLoading: projectLoading } =
    trpc.projects.getById.useQuery(
      { projectId: parseInt(projectId || "0") },
      { enabled: !!projectId }
    );

  const processChaptersMutation = trpc.chapters.create.useMutation({
    onSuccess: () => {
      toast.success("تم معالجة الفصول بنجاح!");
    },
    onError: (error: any) => {
      toast.error(error.message || "حدث خطأ");
    },
  });

  if (projectLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader className="w-12 h-12 text-cyan-400 animate-spin mx-auto" />
          <p className="text-slate-300">جاري تحميل الفيديو...</p>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 flex items-center justify-center">
        <Card className="bg-slate-800 border-slate-700 p-8 text-center">
          <p className="text-slate-300 mb-4">لم يتم العثور على المشروع</p>
          <Button onClick={() => setLocation("/")} variant="outline">
            العودة للرئيسية
          </Button>
        </Card>
      </div>
    );
  }

  const chapters = (project as any)?.chapters || [];

  const handleSelectChapter = (index: number) => {
    setSelectedChapters((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleSelectAll = () => {
    if (selectedChapters.length === chapters.length) {
      setSelectedChapters([]);
    } else {
      setSelectedChapters(chapters.map((_: any, i: number) => i));
    }
  };

  const handleProcess = () => {
    if (selectedChapters.length === 0) {
      toast.error("يرجى اختيار فصل واحد على الأقل");
      return;
    }
    // Process selected chapters
    toast.success("جاري تحميل الفصول المختارة...");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl opacity-20" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl opacity-20" />
      </div>

      {/* Header */}
      <header className="relative border-b border-slate-800/50 backdrop-blur-md bg-slate-950/50 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Button
            variant="ghost"
            onClick={() => setLocation("/")}
            className="mb-4 text-slate-400 hover:text-white"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            العودة
          </Button>
          <h1 className="text-3xl font-bold">اختر الفصول</h1>
          <p className="text-slate-400 mt-1">
            {chapters.length} فصول متاحة للتحميل
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-6">
          {/* Select All */}
          <Card className="bg-gradient-to-r from-slate-800/50 to-slate-900/50 border-slate-700 p-4">
            <button
              onClick={handleSelectAll}
              className="w-full flex items-center gap-3 hover:bg-slate-800/50 p-3 rounded-lg transition"
            >
              <div
                className={`w-6 h-6 rounded border-2 flex items-center justify-center transition ${
                  selectedChapters.length === chapters.length
                    ? "bg-cyan-500 border-cyan-500"
                    : "border-slate-600 hover:border-cyan-500"
                }`}
              >
                {selectedChapters.length === chapters.length && (
                  <CheckCircle2 className="w-4 h-4 text-white" />
                )}
              </div>
              <span className="font-semibold">
                {selectedChapters.length === chapters.length
                  ? "إلغاء تحديد الكل"
                  : "تحديد الكل"}
              </span>
            </button>
          </Card>

          {/* Chapters List */}
          <div className="space-y-3">
            {chapters && chapters.map((chapter: any, index: number) => (
              <Card
                key={index}
                className={`group bg-gradient-to-br from-slate-800/50 to-slate-900/50 border-slate-700 p-6 cursor-pointer transition-all duration-300 ${
                  selectedChapters.includes(index)
                    ? "border-cyan-500/50 bg-slate-800/80"
                    : "hover:border-cyan-500/30"
                }`}
                onClick={() => handleSelectChapter(index)}
              >
                <div className="flex items-start gap-4">
                  {/* Checkbox */}
                  <div
                    className={`w-6 h-6 rounded border-2 flex items-center justify-center mt-1 flex-shrink-0 transition ${
                      selectedChapters.includes(index)
                        ? "bg-cyan-500 border-cyan-500"
                        : "border-slate-600 group-hover:border-cyan-500"
                    }`}
                  >
                    {selectedChapters.includes(index) && (
                      <CheckCircle2 className="w-4 h-4 text-white" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <h3 className="text-lg font-bold text-white group-hover:text-cyan-400 transition">
                          {chapter.title || `الفصل ${index + 1}`}
                        </h3>
                        <p className="text-sm text-slate-400 mt-1">
                          {chapter.description}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-slate-400 flex-shrink-0">
                        <Clock className="w-4 h-4" />
                        <span>
                          {Math.round(
                            ((chapter as any).endTime - (chapter as any).startTime) / 60
                          )}
                          m
                        </span>
                      </div>
                    </div>

                    {/* Time Range */}
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>
                        {Math.floor((chapter as any).startTime / 60)}:
                        {String(Math.round((chapter as any).startTime % 60)).padStart(
                          2,
                          "0"
                        )}
                      </span>
                      <span>→</span>
                      <span>
                        {Math.floor((chapter as any).endTime / 60)}:
                        {String(Math.round((chapter as any).endTime % 60)).padStart(
                          2,
                          "0"
                        )}
                      </span>
                    </div>

                    {/* Features */}
                    <div className="flex gap-4 mt-4 flex-wrap">
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Subtitles className="w-3 h-3 text-cyan-400" />
                        ترجمات
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Volume2 className="w-3 h-3 text-cyan-400" />
                        صوت
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Play className="w-3 h-3 text-cyan-400" />
                        جودة عالية
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Summary */}
          <Card className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-blue-500/50 p-6">
            <div className="space-y-3">
              <h3 className="font-semibold text-white">ملخص الاختيار</h3>
              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div>
                  <p className="text-slate-400">الفصول المختارة</p>
                  <p className="text-2xl font-bold text-cyan-400">
                    {selectedChapters.length}
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">الوقت الإجمالي</p>
                  <p className="text-2xl font-bold text-cyan-400">
                    {Math.round(
                      selectedChapters.reduce(
                        (acc, i) =>
                          acc +
                          ((chapters[i] as any).endTime - (chapters[i] as any).startTime),
                        0
                      ) / 60
                    )}
                    m
                  </p>
                </div>
                <div>
                  <p className="text-slate-400">الحالة</p>
                  <p className="text-2xl font-bold text-cyan-400">
                    {selectedChapters.length > 0 ? "جاهز" : "اختر فصول"}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={handleProcess}
              disabled={
                selectedChapters.length === 0 ||
                processChaptersMutation.isPending
              }
              className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 py-6 text-lg shadow-lg shadow-cyan-500/30"
            >
              {processChaptersMutation.isPending ? (
                <>
                  <Loader className="w-4 h-4 mr-2 animate-spin" />
                  جاري المعالجة...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 mr-2" />
                  حمّل الفصول المختارة
                </>
              )}
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
