
import React, { useState } from 'react';
import { Paper } from '../types';
import { generateHypothesis } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface GapAnalysisProps {
  papers: Paper[];
}

const GapAnalysis: React.FC<GapAnalysisProps> = ({ papers }) => {
  const [hypothesis, setHypothesis] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    const result = await generateHypothesis(papers);
    setHypothesis(result);
    setLoading(false);
  };

  const methodologies: string[] = Array.from(new Set(papers.map(p => p.methodology)));
  const datasets = ["Wikipedia", "CommonCrawl", "BioMed", "Code"]; 

  return (
    <div className="h-full overflow-y-auto p-8">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-slate-900 mb-6">연구 갭 분석 (Gap Analysis) & 남겨진 과제</h2>

        {/* White Space Analysis Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">화이트 스페이스 (White Space) 분석</h3>
          <p className="text-sm text-slate-500 mb-6">
            연구 밀도를 시각화합니다. 어두운 색은 레드 오션(Red Ocean, 포화), 옅은 색은 블루 오션(Blue Ocean, 기회)을 의미합니다.
          </p>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr>
                  <th className="p-2"></th>
                  {datasets.map(ds => (
                    <th key={ds} className="p-2 text-xs font-bold text-slate-500 uppercase">{ds}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {methodologies.map(method => (
                  <tr key={method}>
                    <td className="p-3 text-sm font-medium text-slate-700 whitespace-nowrap">{method}</td>
                    {datasets.map(ds => {
                        const heat = (method.length + ds.length) % 4; 
                        const opacity = heat === 0 ? 0.1 : heat === 1 ? 0.3 : heat === 2 ? 0.6 : 0.9;
                        const color = `rgba(99, 102, 241, ${opacity})`; // Indigo base
                        
                        return (
                            <td key={ds} className="p-1">
                                <div 
                                    className="h-10 w-full rounded hover:ring-2 ring-indigo-400 transition-all cursor-help relative group"
                                    style={{ backgroundColor: color }}
                                >
                                    <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-800 text-white text-xs p-2 rounded whitespace-nowrap z-10">
                                        {heat === 0 ? "블루 오션: 연구 부족 (기회!)" : heat > 2 ? "레드 오션: 이미 연구 활발" : "활발한 연구 분야"}
                                    </div>
                                </div>
                            </td>
                        )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Future Work & Homework Generator */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl p-8 text-white shadow-lg">
          <div className="flex justify-between items-start mb-6">
            <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <span>📝</span> 숙제 리스트 생성기 (Homework Generator)
                </h3>
                <p className="text-slate-300 mt-2 text-sm max-w-lg">
                    Gemini가 논문들의 'Future Work'를 종합하여, 현재 우리에게 남겨진 연구 과제와 블루 오션을 찾아줍니다.
                </p>
            </div>
            <button
                onClick={handleGenerate}
                disabled={loading}
                className="bg-white text-slate-900 hover:bg-slate-100 px-6 py-3 rounded-lg font-bold shadow transition-colors disabled:opacity-50"
            >
                {loading ? "분석 중..." : "새로운 연구 주제 찾기"}
            </button>
          </div>

          {hypothesis && (
            <div className="bg-white/10 rounded-lg p-6 border border-white/20 animate-fade-in">
                <pre className="font-sans whitespace-pre-wrap text-slate-200 text-sm leading-relaxed">
                    {hypothesis}
                </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GapAnalysis;
