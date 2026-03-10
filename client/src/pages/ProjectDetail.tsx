import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, ChevronLeft, CheckCircle2, Circle, AlertCircle, Download } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

interface Chapter {
  title: string;
  description: string;
  startTime: number;
  endTime: number;
}

export default function ProjectDetail() {
  const [, setLocation] = useLocation();
  const [selectedChapters, setSelectedChapters] = useState<Set<number>>(new Set());
  const [isProcessing, setIsProcessing] = useState(false);

  // محاكاة بيانات المشروع
  const project = {
    id: 1,
    youtubeUrl: "https://www.youtube.com/watch?v=example",
    videoTitle: "مثال على الفيديو التعليمي",
    videoDuration: 600,
    videoThumbnailUrl: "https://via.placeholder.com/320x180",
    status: "ready" as const,
    chapters: [
      {
        title: "المقدمة",
        description: "مقدمة الفيديو والمحتوى الذي سيتم تغطيته",
        startTime: 0,
        endTime: 120,
      },
      {
        title: "المحتوى الرئيسي",
        description: "الجزء الأساسي والمهم من الفيديو",
        startTime: 120,
        endTime: 480,
      },
      {
        title: "الخاتمة والملخص",
        description: "ملخص شامل وختام الفيديو",
        startTime: 480,
        endTime: 600,
      },
    ] as Chapter[],
  };

  const toggleChapter = (index: number) => {
    const newSelected = new Set(selectedChapters);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedChapters(newSelected);
  };

  const handleDownload = async () => {
    if (selectedChapters.size === 0) {
      alert("يرجى اختيار فصل واحد على الأقل");
      return;
    }

    setIsProcessing(true);
    try {
      // محاكاة معالجة الفيديو
      await new Promise((resolve) => setTimeout(resolve, 2000));
      alert("تم تحضير الفيديوهات للتحميل بنجاح!");
      // في الواقع، سيتم إرسال الطلب إلى الخادم هنا
    } catch (error) {
      alert("حدث خطأ أثناء معالجة الفيديو");
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* الزر الخلفي */}
        <Button
          variant="ghost"
          onClick={() => setLocation("/")}
          className="mb-8 text-slate-300 hover:text-white hover:bg-slate-700/50"
        >
          <ChevronLeft className="w-4 h-4 mr-2" />
          العودة إلى الرئيسية
        </Button>

        {/* معلومات الفيديو */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* الصورة المصغرة والعنوان */}
          <div className="lg:col-span-1">
            <Card className="bg-slate-800/50 border-slate-700 overflow-hidden">
              <img
                src={project.videoThumbnailUrl}
                alt={project.videoTitle}
                className="w-full h-auto"
              />
              <div className="p-4">
                <h2 className="text-lg font-bold mb-2">{project.videoTitle}</h2>
                <p className="text-sm text-slate-400">
                  المدة: {formatTime(project.videoDuration)}
                </p>
              </div>
            </Card>
          </div>

          {/* معلومات الفيديو */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-800/50 border-slate-700 p-6">
              <h3 className="text-xl font-bold mb-4">معلومات الفيديو</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-slate-400">رابط الفيديو</p>
                  <a
                    href={project.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 break-all"
                  >
                    {project.youtubeUrl}
                  </a>
                </div>
                <div>
                  <p className="text-sm text-slate-400">الحالة</p>
                  <div className="flex items-center gap-2 mt-1">
                    <CheckCircle2 className="w-4 h-4 text-green-400" />
                    <span>جاهز للمعالجة</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-slate-400">عدد الفصول</p>
                  <p className="text-lg font-semibold">
                    {project.chapters.length} فصول
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* اختيار الفصول */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold mb-4">اختر الفصول المراد قصها</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {project.chapters.map((chapter, index) => (
              <Card
                key={index}
                className={`p-4 cursor-pointer transition-all ${
                  selectedChapters.has(index)
                    ? "bg-blue-600/20 border-blue-500"
                    : "bg-slate-800/50 border-slate-700 hover:border-slate-600"
                }`}
                onClick={() => toggleChapter(index)}
              >
                <div className="flex items-start gap-3">
                  <div className="mt-1">
                    {selectedChapters.has(index) ? (
                      <CheckCircle2 className="w-5 h-5 text-blue-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-500" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold mb-1">{chapter.title}</h4>
                    <p className="text-sm text-slate-400 mb-2">
                      {chapter.description}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatTime(chapter.startTime)} - {formatTime(chapter.endTime)}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* ملخص الاختيار والزر */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="text-slate-300">
            {selectedChapters.size === 0 ? (
              <p>اختر فصلاً واحداً على الأقل</p>
            ) : (
              <p>
                تم اختيار <span className="font-bold text-blue-400">{selectedChapters.size}</span>{" "}
                فصل من {project.chapters.length}
              </p>
            )}
          </div>
          <Button
            onClick={handleDownload}
            disabled={selectedChapters.size === 0 || isProcessing}
            className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 disabled:opacity-50"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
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
    </div>
  );
}
