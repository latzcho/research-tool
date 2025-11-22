import { ResearchGraph } from './types';

export const INITIAL_GRAPH_DATA: ResearchGraph = {
  nodes: [
    {
      id: "p1",
      title: "Attention Is All You Need",
      authors: ["Vaswani et al."],
      year: 2017,
      venue: "NIPS",
      methodology: "Transformer",
      abstract: "We propose a new simple network architecture, the Transformer, based solely on attention mechanisms, dispensing with recurrence and convolutions entirely.",
      citations: [],
      limitations: ["Quadratic complexity with respect to sequence length"],
      contributions: ["Parallelization", "Global dependency modeling"],
      url: "https://arxiv.org/abs/1706.03762"
    },
    {
      id: "p2",
      title: "BERT: Pre-training of Deep Bidirectional Transformers",
      authors: ["Devlin et al."],
      year: 2018,
      venue: "NAACL",
      methodology: "Transformer",
      abstract: "BERT is designed to pre-train deep bidirectional representations from unlabeled text by jointly conditioning on both left and right context.",
      citations: ["p1"],
      limitations: ["Mismatch between pre-training and fine-tuning (MASK token)"],
      contributions: ["Bidirectional context", "Masked LM"],
      url: "https://arxiv.org/abs/1810.04805"
    },
    {
      id: "p3",
      title: "RoBERTa: A Robustly Optimized BERT Pretraining Approach",
      authors: ["Liu et al."],
      year: 2019,
      venue: "ArXiv",
      methodology: "Transformer",
      abstract: "We find that BERT was significantly undertrained, and propose an improved recipe for training BERT models.",
      citations: ["p2"],
      limitations: ["Computationally expensive training"],
      contributions: ["Dynamic masking", "Larger batches"],
      url: "https://arxiv.org/abs/1907.11692"
    },
    {
      id: "p4",
      title: "DistilBERT, a distilled version of BERT",
      authors: ["Sanh et al."],
      year: 2019,
      venue: "NeurIPS Workshop",
      methodology: "Distillation",
      abstract: "We present a method to pre-train a smaller general-purpose language representation model, called DistilBERT.",
      citations: ["p2"],
      limitations: ["Slight performance drop compared to full BERT"],
      contributions: ["40% smaller", "60% faster"],
      url: "https://arxiv.org/abs/1910.01108"
    },
    {
      id: "p5",
      title: "Longformer: The Long-Document Transformer",
      authors: ["Beltagy et al."],
      year: 2020,
      venue: "ArXiv",
      methodology: "Sparse Attention",
      abstract: "Longformer's attention mechanism scales linearly with sequence length, making it easy to process documents of thousands of tokens or longer.",
      citations: ["p1", "p3"],
      limitations: ["Complex implementation of sliding window attention"],
      contributions: ["Linear complexity", "Long sequence handling"],
      url: "https://arxiv.org/abs/2004.05150"
    },
    {
      id: "p6",
      title: "LoRA: Low-Rank Adaptation of Large Language Models",
      authors: ["Hu et al."],
      year: 2021,
      venue: "ICLR",
      methodology: "Parameter Efficient Fine-tuning",
      abstract: "LoRA freezes the pre-trained model weights and injects trainable rank decomposition matrices into each layer of the Transformer architecture.",
      citations: ["p2", "p3"],
      limitations: ["Cannot change the hidden dimension size"],
      contributions: ["Vastly reduced trainable parameters", "No inference latency"],
      url: "https://arxiv.org/abs/2106.09685"
    }
  ],
  links: [
    { source: "p1", target: "p2", type: "extension", description: "Adapts Transformer encoder for bidirectional context." },
    { source: "p2", target: "p3", type: "extension", description: "Optimizes training hyperparameters of BERT." },
    { source: "p2", target: "p4", type: "baseline", description: "Distills BERT into a smaller model for efficiency." },
    { source: "p1", target: "p5", type: "extension", description: "Addresses quadratic complexity limitation of original Attention." },
    { source: "p3", target: "p5", type: "baseline", description: "Uses RoBERTa as a base for long-context experiments." },
    { source: "p2", target: "p6", type: "extension", description: "Proposes efficient fine-tuning for large transformer models like BERT/GPT." },
  ]
};

export const METHODOLOGY_COLORS: Record<string, string> = {
  "Transformer": "#60a5fa", // Blue
  "Distillation": "#34d399", // Emerald
  "Sparse Attention": "#f472b6", // Pink
  "Parameter Efficient Fine-tuning": "#fbbf24", // Amber
  "Default": "#94a3b8" // Slate
};