
import React, { useState } from 'react';
import { fetchResearchGraph } from '../services/geminiService';
import { ResearchGraph } from '../types';

interface TopicExplorerProps {
  onGraphGenerated: (graph: ResearchGraph, topicName: string) => void;
}

const TopicExplorer: React.FC<TopicExplorerProps> = ({ onGraphGenerated }) => {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError('');
    
    const graph = await fetchResearchGraph(topic);
    
    if (graph && graph.nodes.length > 0) {
      onGraphGenerated(graph, topic);
    } else {
      setError('그래프를 생성할 수 없습니다. 다른 주제를 시도하거나 API 키를 확인해주세요.');
    }
    setLoading(false);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-8 bg-slate-50">
        <div className="w-full max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">연구 주제 탐색 (Research Topic Explorer)</h2>
            <p className="text-slate-500 mb-8">
                관심 있는 연구 주제(예: "Diffusion Models", "Quantum Error Correction")를 입력하세요.<br/>
                AI가 핵심 논문들의 족보(Genealogy)와 한계점 극복 과정을 시각화해 줍니다.
            </p>
            
            <form onSubmit={handleSearch} className="relative shadow-xl rounded-2xl bg-slate-800 p-2 flex items-center border border-slate-700 focus-within:ring-2 ring-indigo-500 transition-all">
                <div className="pl-4 text-slate-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
                <input 
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="연구 주제를 입력하세요..."
                    className="w-full p-4 text-lg outline-none bg-transparent text-white placeholder-slate-500 rounded-xl"
                    disabled={loading}
                />
                <button 
                    type="submit"
                    disabled={loading || !topic.trim()}
                    className="absolute right-2 top-2 bottom-2 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>분석 중...</span>
                        </>
                    ) : (
                        <span>그래프 생성</span>
                    )}
                </button>
            </form>
            
            {error && (
                <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
                    {error}
                </div>
            )}

            <div className="mt-10 grid grid-cols-3 gap-4">
                {['Diffusion Models', 'Graph Neural Networks', 'PnP Problem'].map(t => (
                    <button 
                        key={t}
                        onClick={() => setTopic(t)}
                        className="p-3 bg-white border border-slate-200 rounded-lg text-sm text-slate-600 hover:border-indigo-300 hover:text-indigo-600 transition-all"
                    >
                        {t}
                    </button>
                ))}
            </div>
        </div>
    </div>
  );
};

export default TopicExplorer;
