
import React, { useState, useEffect } from 'react';
import { Paper } from '../types';
import { generateSynthesisMatrix } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface SynthesisMatrixProps {
  papers: Paper[];
}

const SynthesisMatrix: React.FC<SynthesisMatrixProps> = ({ papers }) => {
  const [matrixMarkdown, setMatrixMarkdown] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (papers.length > 0 && !matrixMarkdown) {
        handleGenerate();
    }
  }, [papers]);

  const handleGenerate = async () => {
    setLoading(true);
    const result = await generateSynthesisMatrix(papers);
    setMatrixMarkdown(result);
    setLoading(false);
  };

  return (
    <div className="h-full overflow-y-auto p-8 bg-slate-50">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
            <div>
                <h2 className="text-2xl font-bold text-slate-900">자동 종합 매트릭스 (Auto-Synthesis Matrix)</h2>
                <p className="text-slate-500 text-sm">AI가 'Related Work' 작성을 위해 생성한 비교 분석표입니다.</p>
            </div>
            <button 
                onClick={handleGenerate}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-bold shadow transition-colors flex items-center gap-2 disabled:opacity-50"
            >
                {loading ? "종합 중..." : "매트릭스 다시 생성"}
            </button>
        </div>

        {loading ? (
            <div className="flex flex-col items-center justify-center h-64 bg-white rounded-xl border border-slate-200 shadow-sm">
                 <svg className="animate-spin h-10 w-10 text-indigo-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span className="text-slate-500 font-medium">논문을 읽고 인사이트를 추출하는 중...</span>
            </div>
        ) : matrixMarkdown ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 prose prose-slate max-w-none prose-table:border-collapse prose-th:bg-slate-50 prose-th:text-slate-700 prose-td:border prose-td:border-slate-200 prose-td:p-3 prose-td:text-sm">
                <ReactMarkdown>{matrixMarkdown}</ReactMarkdown>
            </div>
        ) : (
            <div className="text-center py-20 text-slate-400">
                생성된 매트릭스가 없습니다.
            </div>
        )}
      </div>
    </div>
  );
};

export default SynthesisMatrix;
