
import { GoogleGenAI, Type } from "@google/genai";
import { Paper, Link, ResearchGraph } from '../types';

// Initialize Gemini Client
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const analyzeLink = async (sourcePaper: Paper, targetPaper: Paper): Promise<string>  => {
  if (!apiKey) return "API 키가 없습니다.";

  const prompt = `
    두 연구 논문 간의 관계를 분석하십시오.
    
    논문 A (Source/과거): "${sourcePaper.title}"
    초록: ${sourcePaper.abstract}
    한계점: ${sourcePaper.limitations?.join(", ")}

    논문 B (Target/최신): "${targetPaper.title}"
    초록: ${targetPaper.abstract}
    
    Task: 논문 B가 논문 A의 어떤 구체적인 한계점을 해결했거나, 어떤 방법론을 계승/발전시켰는지 한국어로 설명해 주세요. (공손한 경어체 사용, 2~3문장 요약)
    
    예시: "이 후속 논문은 원본 논문의 '계산 복잡도' 문제를 해결하기 위해 '양자화' 기법을 도입했습니다."
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "분석을 생성할 수 없습니다.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "관계 분석 중 오류가 발생했습니다.";
  }
};

export const generateHypothesis = async (papers: Paper[]): Promise<string> => {
    if (!apiKey) return "API 키가 없습니다.";

    const papersContext = papers.map(p => `- ${p.title} (${p.year}): ${p.methodology}. Limitations: ${p.limitations?.join(", ")}`).join("\n");

    const prompt = `
        당신은 수석 연구원입니다. 다음 논문 리스트를 분석하십시오.
        
        논문 목록:
        ${papersContext}

        목표: 
        1. 최신 논문들의 'Future Work'나 한계점을 종합하여 **"현재 남겨진 숙제 리스트 (Homework List)"**를 작성하십시오.
        2. 아직 연구가 부족한 **"블루 오션 (Blue Ocean)"** 영역을 식별하십시오. (예: "아직 이 분야에서 '실시간 모바일 구동'에 대한 연구는 부족한 상태입니다.")
        
        결과는 한국어로 작성하고, 마크다운 형식을 사용하여 가독성 있게 출력하십시오.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "제안을 생성할 수 없습니다.";
    } catch (error) {
        return "가설 생성 중 오류가 발생했습니다.";
    }
}

export const generateSynthesisMatrix = async (papers: Paper[]): Promise<string> => {
    if (!apiKey) return "API 키가 없습니다.";

    // Limit to top 10 papers to avoid token limits if graph is huge
    const context = papers.slice(0, 10).map(p => 
        `ID: ${p.id}\nTitle: ${p.title}\nYear: ${p.year}\nAbstract: ${p.abstract}\nMethod: ${p.methodology}`
    ).join("\n---\n");

    const prompt = `
        이 연구 논문들에 대한 "종합 비교 매트릭스 (Synthesis Matrix)"를 작성하십시오.
        다음 컬럼을 가진 마크다운 테이블(Table)로 출력하십시오. 내용은 모두 **한국어**로 번역/요약하십시오.
        
        | 논문 제목 | 핵심 방법론 | 데이터셋/입력 | 주요 결과/지표 | 치명적 한계점 |
        
        각 셀의 내용은 10단어 이내로 간결하게 작성하십시오.
        
        논문 데이터:
        ${context}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "매트릭스 생성 실패.";
    } catch (error) {
        console.error(error);
        return "매트릭스 생성 중 오류 발생.";
    }
}

export const simulateExperiment = async (paperA: Paper, paperB: Paper): Promise<string> => {
    if (!apiKey) return "API 키가 없습니다.";

    const prompt = `
        "가상 실험 (Virtual Experiment)" 시뮬레이션을 수행하십시오.
        
        논문 A (기반 모델/방법론): "${paperA.title}" - ${paperA.methodology}
        논문 B (새로운 기법/데이터셋): "${paperB.title}" - ${paperB.methodology}
        
        시나리오: 논문 B의 핵심 기법이나 최적화 방식을 논문 A의 아키텍처나 문제 설정에 적용한다고 가정해 봅시다.
        
        1. 예상되는 결과 (Expected Outcome): 무엇이 개선될까요? (속도, 정확도, 강건성 등)
        2. 잠재적 충돌 (Potential Conflict): 무엇이 호환되지 않거나 문제가 될까요?
        3. 새로운 논문 제목 제안: 이 하이브리드 접근 방식에 어울리는 멋진 한국어 제목을 지어주세요.
        
        결과는 **한국어**로 작성하고 마크다운 형식을 사용하십시오.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
        });
        return response.text || "시뮬레이션 실패.";
    } catch (error) {
        return "시뮬레이션 중 오류 발생.";
    }
}

export const fetchResearchGraph = async (topic: string): Promise<ResearchGraph | null> => {
    if (!apiKey) return null;

    const prompt = `
        Generate a research genealogy graph for the topic: "${topic}".
        
        1. Identify 10-12 Key Research Papers.
        2. **CRITICAL**: Identify conflict or critique relationships. 
           - If Paper B refutes, critiques, or addresses a limitation of Paper A -> type: "critique"
           - If Paper B inherits, extends, or uses the methodology of Paper A -> type: "extension"
           - If Paper B just cites Paper A for context -> type: "baseline"
        3. For each paper, provide a valid direct URL (ArXiv/PDF).
        4. Translate Title, Methodology, Abstract, Limitations, Contributions into **Korean** if possible, or keep English if technical terms are better in English. Ideally, abstract should be Korean.

        Return a valid JSON object matching this structure:
        {
            "nodes": [
                { "id": "p1", "title": "...", "authors": ["..."], "year": 2020, "venue": "CVPR", "abstract": "Korean text...", "methodology": "...", "limitations": ["Korean text..."], "contributions": ["Korean text..."], "url": "...", "citations": [] }
            ],
            "links": [
                { "source": "p1", "target": "p2", "type": "extension", "description": "Korean text explaining the link..." }
            ]
        }
        
        Link type options (Must be one of these): 
        - "extension" (Green edge: Inherited/Improved)
        - "critique" (Red edge: Refuted/Critiqued/Fixed Limitation)
        - "baseline" (Gray edge: Simple citation)
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        nodes: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    id: { type: Type.STRING },
                                    title: { type: Type.STRING },
                                    authors: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    year: { type: Type.INTEGER },
                                    venue: { type: Type.STRING },
                                    abstract: { type: Type.STRING },
                                    methodology: { type: Type.STRING },
                                    limitations: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    contributions: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    citations: { type: Type.ARRAY, items: { type: Type.STRING } },
                                    url: { type: Type.STRING }
                                },
                                required: ["id", "title", "year", "methodology", "abstract"]
                            }
                        },
                        links: {
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    source: { type: Type.STRING },
                                    target: { type: Type.STRING },
                                    type: { type: Type.STRING, enum: ["extension", "critique", "baseline"] },
                                    description: { type: Type.STRING }
                                },
                                required: ["source", "target", "type", "description"]
                            }
                        }
                    },
                    required: ["nodes", "links"]
                }
            }
        });

        const data = JSON.parse(response.text || "null");
        return data as ResearchGraph;
    } catch (e) {
        console.error("Graph generation error:", e);
        return null;
    }
}

export const parsePdfContent = async (text: string): Promise<{
    title?: string;
    year?: number;
    abstract?: string;
    methodology?: string;
    limitations?: string[];
}> => {
    if (!apiKey) return {};

    const prompt = `
        You are an academic paper parser. Analyze the provided text (which may be a raw text dump from a PDF) and extract structured metadata.
        
        Text Content (First 20k chars):
        ${text.substring(0, 20000)}
        
        Goal: Extract Title, Year, Abstract, Methodology, and Limitations.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        year: { type: Type.INTEGER },
                        abstract: { type: Type.STRING },
                        methodology: { type: Type.STRING },
                        limitations: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["title", "abstract"]
                }
            }
        });

        const json = JSON.parse(response.text || "{}");
        return json;
    } catch (error) {
        console.error("Error parsing paper content:", error);
        return {};
    }
};
