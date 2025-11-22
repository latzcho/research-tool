
import React, { useState, useCallback } from 'react';
import { INITIAL_GRAPH_DATA } from './constants';
import { Paper, Link, ResearchGraph } from './types';
import GraphVisualization from './components/GraphVisualization';
import DetailsPanel from './components/DetailsPanel';
import GapAnalysis from './components/GapAnalysis';
import TopicExplorer from './components/TopicExplorer';
import SynthesisMatrix from './components/SynthesisMatrix';
import HypothesisLab from './components/HypothesisLab';

enum ViewState {
  GRAPH = 'GRAPH',
  GAP_ANALYSIS = 'GAP_ANALYSIS',
  EXPLORE = 'EXPLORE',
  MATRIX = 'MATRIX',
  LAB = 'LAB'
}

// Define a type for saved topics
interface SavedTopic {
    id: string;
    title: string;
    graph: ResearchGraph;
    timestamp: number;
}

function App() {
  const [topics, setTopics] = useState<SavedTopic[]>([
      { id: 'initial', title: 'Demo: Transformers', graph: INITIAL_GRAPH_DATA, timestamp: Date.now() }
  ]);
  const [currentTopicId, setCurrentTopicId] = useState<string>('initial');
  const [view, setView] = useState<ViewState>(ViewState.GRAPH);
  
  const [selectedPaper, setSelectedPaper] = useState<Paper | null>(null);
  const [selectedLink, setSelectedLink] = useState<{ link: Link; source: Paper; target: Paper } | null>(null);

  // Helper to get current graph data
  const graphData = topics.find(t => t.id === currentTopicId)?.graph || INITIAL_GRAPH_DATA;

  const handleNodeClick = useCallback((paper: Paper) => {
    setSelectedLink(null);
    setSelectedPaper(paper);
  }, []);

  const handleLinkClick = useCallback((link: Link, source: Paper, target: Paper) => {
    setSelectedPaper(null);
    setSelectedLink({ link, source, target });
  }, []);

  const handleGraphGenerated = (newGraph: ResearchGraph, topicName: string) => {
    const newTopic: SavedTopic = {
        id: Date.now().toString(),
        title: topicName,
        graph: newGraph,
        timestamp: Date.now()
    };
    setTopics(prev => [newTopic, ...prev]);
    setCurrentTopicId(newTopic.id);
    setView(ViewState.GRAPH);
  };

  return (
    <div className="flex h-screen w-screen bg-slate-50 overflow-hidden text-slate-800 font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-20 bg-white border-r border-slate-200 flex flex-col items-center py-6 z-30 shadow-sm flex-shrink-0">
        <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center mb-8 shadow-indigo-200 shadow-lg cursor-default">
            <span className="text-white font-bold text-xl">S</span>
        </div>

        <nav className="flex flex-col gap-6 w-full">
            <NavButton 
                active={view === ViewState.EXPLORE} 
                onClick={() => setView(ViewState.EXPLORE)} 
                icon="🔍" 
                label="탐색"
            />
            <NavButton 
                active={view === ViewState.GRAPH} 
                onClick={() => setView(ViewState.GRAPH)} 
                icon="🕸️" 
                label="그래프"
            />
            <NavButton 
                active={view === ViewState.MATRIX} 
                onClick={() => setView(ViewState.MATRIX)} 
                icon="📊" 
                label="매트릭스"
            />
            <NavButton 
                active={view === ViewState.LAB} 
                onClick={() => setView(ViewState.LAB)} 
                icon="⚗️" 
                label="실험실"
            />
            <NavButton 
                active={view === ViewState.GAP_ANALYSIS} 
                onClick={() => setView(ViewState.GAP_ANALYSIS)} 
                icon="🔭" 
                label="갭 분석"
            />
        </nav>
      </aside>

      {/* Second Sidebar: Topic History (Visible always or conditionally) */}
      <aside className="w-64 bg-slate-50 border-r border-slate-200 flex flex-col z-20 shadow-inner hidden md:flex">
          <div className="p-4 border-b border-slate-200">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">최근 연구 주제</h3>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {topics.map(topic => (
                  <button
                    key={topic.id}
                    onClick={() => {
                        setCurrentTopicId(topic.id);
                        setView(ViewState.GRAPH);
                    }}
                    className={`w-full text-left p-3 rounded-lg text-sm transition-all ${
                        currentTopicId === topic.id 
                        ? 'bg-white shadow-sm border border-slate-200 text-indigo-700 font-semibold' 
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                      <div className="truncate">{topic.title}</div>
                      <div className="text-[10px] text-slate-400 mt-1">
                          {new Date(topic.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </div>
                  </button>
              ))}
          </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 relative h-full flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 flex-shrink-0">
            <div>
                <h1 className="text-lg font-bold text-slate-800">ScholarGraph AI</h1>
                <p className="text-xs text-slate-500">연구 족보(Genealogy) 및 빈틈(Gap) 분석 도구</p>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-full font-medium">
                    현재 주제: {topics.find(t => t.id === currentTopicId)?.title}
                </span>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                    {graphData.nodes.length} Papers
                </span>
                {!process.env.API_KEY && (
                     <span className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded border border-red-200">
                     API Key Missing
                 </span>
                )}
            </div>
        </header>

        {/* Workspace */}
        <div className="flex-1 relative overflow-hidden bg-slate-100/50">
            {view === ViewState.GRAPH && (
                <GraphVisualization 
                    data={graphData} 
                    onNodeClick={handleNodeClick} 
                    onLinkClick={handleLinkClick}
                />
            )}
            {view === ViewState.EXPLORE && (
                <TopicExplorer onGraphGenerated={handleGraphGenerated} />
            )}
            {view === ViewState.GAP_ANALYSIS && (
                <GapAnalysis papers={graphData.nodes} />
            )}
            {view === ViewState.MATRIX && (
                <SynthesisMatrix papers={graphData.nodes} />
            )}
            {view === ViewState.LAB && (
                <HypothesisLab papers={graphData.nodes} />
            )}
        </div>
      </main>

      {/* Right Panel (Context) - Only show in Graph Mode */}
      {view === ViewState.GRAPH && (selectedPaper || selectedLink) && (
        <DetailsPanel 
            selectedPaper={selectedPaper} 
            selectedLink={selectedLink}
            onClose={() => { setSelectedPaper(null); setSelectedLink(null); }}
        />
      )}
    </div>
  );
}

const NavButton = ({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: string, label: string }) => (
    <button 
        onClick={onClick}
        className={`flex flex-col items-center gap-1 p-2 w-full transition-all border-l-4 ${active ? 'border-indigo-600 bg-indigo-50' : 'border-transparent hover:bg-slate-50'}`}
    >
        <span className="text-xl filter drop-shadow-sm">{icon}</span>
        <span className={`text-[10px] font-medium ${active ? 'text-indigo-700' : 'text-slate-500'}`}>{label}</span>
    </button>
);

export default App;
