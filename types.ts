
export interface Paper {
  id: string;
  title: string;
  authors: string[];
  year: number;
  venue: string;
  abstract: string;
  citations: string[]; // IDs of papers this paper cites (outgoing edges)
  methodology: string; // e.g., "Transformer", "CNN", "RNN"
  limitations?: string[]; // AI extracted limitations
  contributions?: string[]; // AI extracted contributions
  url?: string; // Link to PDF or ArXiv page
}

export interface Link {
  source: string;
  target: string;
  type: 'extension' | 'critique' | 'baseline'; // Nature of citation
  description?: string; // AI generated explanation of the link (e.g., "Solved latency issue")
}

export interface ResearchGraph {
  nodes: Paper[];
  links: Link[];
}

export enum AnalysisType {
  LIMITATION_MAPPING = 'LIMITATION_MAPPING', // How B fixed A
  BOTTLENECK = 'BOTTLENECK', // Current state problems
  HYPOTHESIS = 'HYPOTHESIS', // Blue ocean suggestions
}

export interface AISuggestion {
  title: string;
  description: string;
  reasoning: string;
  relatedPaperIds: string[];
}
