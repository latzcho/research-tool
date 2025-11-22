
import React, { useState } from 'react';
import { Paper } from '../types';
import { simulateExperiment } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface HypothesisLabProps {
  papers: Paper[];
}

const HypothesisLab: React.FC<HypothesisLabProps> = ({ papers }) => {
  const [paperAId, setPaperAId] = useState<string>('');
  const [paperBId, setPaperBId] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleSimulate = async () => {
    const pA = papers.find(p => p.id === paperAId);
    const pB = papers.find(p => p.id === paperBId);
    
    if (pA && pB) {
        setLoading(true);
        const simResult = await simulateExperiment(pA, pB);
        setResult(simResult);
        setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-8 bg-slate-100">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-slate-900 mb-2">가상 실험실 (Hypothesis Simulator)</h2>
        <p className="text-slate-500 mb-8">두 개의 논문을 결합하여 새로운 연구 아이디어를 시뮬레이션해 보세요.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">기반 모델 / 문제 (Paper A)</label>
                <select 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 ring-indigo-500"
                    value={paperAId}
                    onChange={(e) => setPaperAId(e.target.value)}
                >
                    <option value="">논문 선택...</option>
                    {papers.map(p => <option key={p.id} value={p.id}>{p.year} - {p.title}</option>)}
                </select>
            </div>

            <div className="flex items-center justify-center md:hidden text-slate-300">
                <span className="text-2xl">+</span>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                <label className="block text-xs font-bold text-slate-400 uppercase mb-2">새로운 기법 / 기능 (Paper B)</label>
                <select 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 ring-indigo-500"
                    value={paperBId}
                    onChange={(e) => setPaperBId(e.target.value)}
                >
                    <option value="">논문 선택...</option>
                    {papers.map(p => <option key={p.id} value={p.id}>{p.year} - {p.title}</option>)}
                </select>
            </div>
        </div>

        <div className="text-center mb-10">
            <button 
                onClick={handleSimulate}
                disabled={!paperAId || !paperBId || loading}
                className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all transform hover:scale-105 disabled:opacity-50 disabled:scale-100"
            >
                {loading ? "시뮬레이션 실행 중..." : "⚗️ 가상 실험 실행"}
            </button>
        </div>

        {result && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden animate-fade-in">
                <div className="bg-slate-900 p-4 flex items-center gap-2">
                    <span className="text-xl">🧪</span>
                    <h3 className="text-white font-bold">시뮬레이션 결과</h3>
                </div>
                <div className="p-8 prose prose-indigo max-w-none">
                    <ReactMarkdown>{result}</ReactMarkdown>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default HypothesisLab;
