import React, { useState } from 'react';
import { parsePdfContent } from '../services/geminiService';
import { Paper } from '../types';

interface PaperUploadProps {
  onUpload: (papers: Paper[]) => void;
}

const PaperUpload: React.FC<PaperUploadProps> = ({ onUpload }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const parseCSV = (text: string): Paper[] => {
    const lines = text.split(/\r\n|\n/);
    const papers: Paper[] = [];
    // Simple heuristic: assume first row is header if it contains "title" or "year"
    // We will try to map generic column indices if header exists, otherwise assume:
    // Title, Authors, Year, Abstract, Venue
    
    let startIndex = 0;
    const header = lines[0].toLowerCase();
    if (header.includes('title') || header.includes('year')) {
        startIndex = 1;
    }

    for (let i = startIndex; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        // Basic CSV split handling quotes roughly
        const cols: string[] = [];
        let current = '';
        let inQuote = false;
        for (const char of line) {
            if (char === '"') { inQuote = !inQuote; }
            else if (char === ',' && !inQuote) { cols.push(current.trim()); current = ''; }
            else { current += char; }
        }
        cols.push(current.trim());

        if (cols.length >= 1) {
             papers.push({
                id: `csv-${Date.now()}-${i}`,
                title: cols[0]?.replace(/^"|"$/g, '') || "Untitled",
                authors: cols[1] ? [cols[1].replace(/^"|"$/g, '')] : ["Unknown"],
                year: parseInt(cols[2]?.replace(/^"|"$/g, '') || "0") || new Date().getFullYear(),
                venue: cols[4]?.replace(/^"|"$/g, '') || "Imported CSV",
                abstract: cols[3]?.replace(/^"|"$/g, '') || "No abstract provided",
                methodology: "Imported Data",
                limitations: [],
                citations: []
             });
        }
    }
    return papers;
  };

  const processFile = async (file: File) => {
    setParsing(true);
    setMessage(`Processing ${file.name}...`);

    const reader = new FileReader();
    reader.onload = async (e) => {
        const text = e.target?.result as string;
        
        if (file.name.endsWith('.csv')) {
            try {
                const papers = parseCSV(text);
                if (papers.length > 0) {
                    onUpload(papers);
                    setMessage(`Successfully imported ${papers.length} papers from CSV!`);
                } else {
                    setMessage('No valid papers found in CSV.');
                }
            } catch (err) {
                setMessage('Error parsing CSV file.');
            }
            setParsing(false);
            setTimeout(() => setMessage(''), 3000);
            return;
        }

        // Existing logic for Text/PDF (Simulated)
        if (file.type === 'application/pdf' || file.type === 'text/plain' || file.name.endsWith('.txt')) {
             setMessage(`Parsing content with Gemini...`);
             const extractedData = await parsePdfContent(text || "Sample text for " + file.name);
        
             if (extractedData.title) {
                  const newPaper: Paper = {
                     id: `p${Date.now()}`,
                     title: extractedData.title || file.name,
                     authors: ["Unknown Author"], 
                     year: extractedData.year || new Date().getFullYear(),
                     venue: "Uploaded",
                     abstract: extractedData.abstract || "No abstract extracted",
                     methodology: extractedData.methodology || "Unspecified",
                     limitations: extractedData.limitations || [],
                     citations: []
                  };
                  onUpload([newPaper]);
                  setMessage('Paper successfully added to graph!');
             } else {
                 setMessage('Failed to extract meaningful data.');
             }
             setParsing(false);
             setTimeout(() => setMessage(''), 3000);
        } else {
            setMessage('Unsupported file type.');
            setParsing(false);
        }
    };

    reader.readAsText(file); 
  };

  return (
    <div className="p-6">
        <h2 className="text-xl font-bold text-slate-800 mb-4">Add Research Paper</h2>
        <div
            className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center transition-colors ${
                isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400'
            }`}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                if (e.dataTransfer.files[0]) processFile(e.dataTransfer.files[0]);
            }}
        >
            <div className="bg-indigo-100 p-4 rounded-full mb-4 text-indigo-600">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
            </div>
            <p className="text-slate-600 font-medium mb-1">Click to upload or drag and drop</p>
            <p className="text-xs text-slate-400 mb-4">PDF, TXT, or CSV</p>
            
            <input 
                type="file" 
                onChange={handleFileChange} 
                className="hidden" 
                id="file-upload"
                accept=".pdf,.txt,.csv"
            />
            <label 
                htmlFor="file-upload"
                className="cursor-pointer bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
                Browse Files
            </label>
            
            <div className="mt-6 text-xs text-slate-400 text-center">
                <p className="font-semibold mb-1">CSV Format Example:</p>
                <code className="bg-slate-100 p-1 rounded block">Title, Authors, Year, Abstract, Venue</code>
            </div>

            {parsing && <p className="mt-4 text-sm text-indigo-600 animate-pulse">{message}</p>}
            {!parsing && message && <p className="mt-4 text-sm text-green-600">{message}</p>}
        </div>
    </div>
  );
};

export default PaperUpload;
