'use client';

import React from 'react';
import { Loader2, AlertCircle, Info } from 'lucide-react';

interface AIReportProps {
  analysis: string | null;
  isLoading: boolean;
  error: string | null;
}

const AIReport: React.FC<AIReportProps> = ({ analysis, isLoading, error }) => {
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-accent">
        <Loader2 className="w-8 h-8 animate-spin" />
        <p className="animate-pulse font-medium">الذكاء الاصطناعي يقوم بتحليل السوق الآن...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2 text-red-400">
        <AlertCircle className="w-8 h-8" />
        <p>{error}</p>
        <p className="text-xs text-gray-500">تأكد من إعداد مفتاح API الخاص بـ Gemini</p>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-2 text-gray-500">
        <Info className="w-8 h-8" />
        <p>انقر على "AI Analysis" للحصول على تحليل ذكي للصفقة</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pr-2 custom-scrollbar">
      <div className="prose prose-invert max-w-none text-right" dir="rtl">
        <div className="whitespace-pre-wrap leading-relaxed text-gray-200">
          {analysis}
        </div>
      </div>

      <div className="mt-8 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
        <p className="text-xs text-yellow-500 text-center">
          ⚠️ تنبيه: جميع التحليلات المقدمة هي للاسترشاد فقط وليست نصيحة مالية. أنت مسؤول بالكامل عن قراراتك.
        </p>
      </div>
    </div>
  );
};

export default AIReport;
