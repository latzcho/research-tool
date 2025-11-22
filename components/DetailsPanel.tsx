
import React, { useState } from 'react';
import { Paper, Link } from '../types';
import { analyzeLink } from '../services/geminiService';

interface DetailsPanelProps {
  selectedPaper: Paper | null;
  selectedLink: { link: Link; source: Paper; target: Paper } | null;
  onClose: () => void;
}

const DetailsPanel: React.FC<DetailsPanelProps> = ({ selectedPaper, selectedLink, onClose }) => {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyzeLink = async () => {
    if (!selectedLink) return;
    setLoading(true);
    const result = await analyzeLink(selectedLink.source, selectedLink.target);
    setAiAnalysis(result);
    setLoading(false);
  };

  if (!selectedPaper && !selectedLink) {
    return (
      <div className="w-96 h-full bg-white border-l border-slate-200 p-6 flex flex-col items-center justify-center text-slate-400">
        <p>노드나 연결선을 클릭하여 상세 정보를 확인하세요.</p>
      </div>
    );
  }

  return (
    <div className="w-96 h-full bg-white border-l border-slate-200 flex flex-col shadow-2xl z-40 overflow-y-auto">
      <div className="p-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white/95 backdrop-blur z-10">
        <h2 className="font-bold text-slate-800 text-lg">
          {selectedPaper ? '논문 상세 정보' : '연결 관계 분석'}
        </h2>
        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">✕</button>
      </div>

      <div className="p-6 flex-1">
        {selectedPaper && (
          <>
            <div className="flex items-center gap-2 mb-3">
                 <span className="inline-block px-2 py-1 bg-blue-50 text-blue-600 text-xs font-bold rounded uppercase tracking-wide">
                    {selectedPaper.venue}
                </span>
                <span className="text-slate-400 text-xs">•</span>
                <span className="text-slate-500 text-xs font-semibold">{selectedPaper.year}</span>
            </div>
           
            <h3 className="text-xl font-bold text-slate-900 mb-2 leading-tight">{selectedPaper.title}</h3>
            <p className="text-sm text-slate-500 mb-6 italic">{selectedPaper.authors.join(', ')}</p>
            
            {selectedPaper.url ? (
                <a 
                    href={selectedPaper.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-full mb-8 py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-200 transition-all flex justify-center items-center gap-2 text-sm hover:-translate-y-0.5"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    논문 보기 / 다운로드
                </a>
            ) : (
                <div className="w-full mb-8 py-3 px-4 bg-slate-100 text-slate-400 rounded-xl font-medium text-center text-sm">
                    링크 없음
                </div>
            )}

            <div className="mb-8">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">초록 (Abstract)</h4>
              <p className="text-sm text-slate-700 leading-relaxed border-l-2 border-slate-200 pl-3">{selectedPaper.abstract}</p>
            </div>

            <div className="mb-6 bg-rose-50 p-4 rounded-xl border border-rose-100">
              <h4 className="text-xs font-bold text-rose-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
                한계점 (Limitations)
              </h4>
              <ul className="space-y-2">
                {selectedPaper.limitations?.map((lim, i) => (
                  <li key={i} className="text-sm text-rose-800 flex items-start gap-2">
                      <span className="text-rose-400 mt-1">•</span>
                      <span>{lim}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100">
              <h4 className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                기여점 (Contributions)
              </h4>
              <ul className="space-y-2">
                {selectedPaper.contributions?.map((con, i) => (
                  <li key={i} className="text-sm text-emerald-800 flex items-start gap-2">
                      <span className="text-emerald-400 mt-1">•</span>
                      <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {selectedLink && (
          <div className="flex flex-col h-full">
            <div className="flex flex-col items-center mb-8">
                <div className="text-center p-4 bg-slate-50 rounded-xl border border-slate-100 w-full shadow-sm">
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Source (기존 연구)</div>
                    <div className="font-bold text-slate-700 text-sm">{selectedLink.source.title}</div>
                </div>
                <div className="h-6 w-0.5 bg-slate-200 my-1"></div>
                <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-slate-400 text-xs">▼</div>
                <div className="h-6 w-0.5 bg-slate-200 my-1"></div>
                <div className="text-center p-4 bg-slate-50 rounded-xl border border-slate-100 w-full shadow-sm">
                    <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Target (후속 연구)</div>
                    <div className="font-bold text-slate-700 text-sm">{selectedLink.target.title}</div>
                </div>
            </div>

            <div className="flex-1">
                <div className="mb-4 flex items-center justify-between">
                     <h4 className="text-sm font-bold text-slate-800">인용 관계 유형</h4>
                     <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                         selectedLink.link.type === 'critique' ? 'bg-rose-100 text-rose-600' : 
                         selectedLink.link.type === 'extension' ? 'bg-emerald-100 text-emerald-600' : 
                         'bg-slate-100 text-slate-600'
                     }`}>
                         {selectedLink.link.type === 'critique' ? '반박/한계지적' : selectedLink.link.type === 'extension' ? '계승/발전' : '단순인용'}
                     </span>
                </div>
                
                {selectedLink.link.description ? (
                     <p className="text-sm text-slate-700 bg-yellow-50 p-4 rounded-xl border border-yellow-100 italic mb-6 shadow-sm">
                     "{selectedLink.link.description}"
                   </p>
                ) : null}

                {!aiAnalysis ? (
                    <button 
                        onClick={handleAnalyzeLink}
                        disabled={loading}
                        className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 transition-all disabled:opacity-50 flex justify-center items-center gap-2"
                    >
                        {loading ? (
                            <>
                                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                분석 중...
                            </>
                        ) : (
                            <>
                                <span className="text-lg">✨</span> AI 상세 분석 (맥락 파악)
                            </>
                        )}
                    </button>
                ) : (
                    <div className="bg-indigo-50 p-5 rounded-xl border border-indigo-100 animate-fade-in shadow-inner">
                        <h5 className="text-indigo-600 font-bold text-xs uppercase mb-3 flex items-center gap-1">
                            <span className="text-lg">✨</span> AI Insight
                        </h5>
                        <p className="text-sm text-slate-700 leading-relaxed">{aiAnalysis}</p>
                    </div>
                )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailsPanel;
