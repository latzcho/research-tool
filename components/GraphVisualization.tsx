
import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Paper, Link, ResearchGraph } from '../types';
import { METHODOLOGY_COLORS } from '../constants';

interface GraphVisualizationProps {
  data: ResearchGraph;
  onNodeClick: (paper: Paper) => void;
  onLinkClick: (link: Link, source: Paper, target: Paper) => void;
}

const GraphVisualization: React.FC<GraphVisualizationProps> = ({ data, onNodeClick, onLinkClick }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });

  useEffect(() => {
    if (!wrapperRef.current) return;
    const updateDim = () => {
        setDimensions({
            width: wrapperRef.current!.offsetWidth,
            height: wrapperRef.current!.offsetHeight
        });
    };
    window.addEventListener('resize', updateDim);
    updateDim();
    return () => window.removeEventListener('resize', updateDim);
  }, []);

  useEffect(() => {
    if (!data.nodes.length || !svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove(); // Clear previous

    const width = dimensions.width;
    const height = dimensions.height;

    // Create a container group for zooming
    const g = svg.append("g");

    // Zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.1, 4])
        .on("zoom", (event) => {
            g.attr("transform", event.transform);
        });

    svg.call(zoom);

    // Scales
    const years = data.nodes.map(d => d.year);
    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);
    const yearSpan = maxYear - minYear;
    
    // Make the timeline wider if there are many years
    const effectiveWidth = Math.max(width, yearSpan * 300); 
    
    const xScale = d3.scaleLinear()
      .domain([minYear - 0.5, maxYear + 0.5])
      .range([100, effectiveWidth - 100]);

    // Simulation
    const simulation = d3.forceSimulation(data.nodes as d3.SimulationNodeDatum[])
      .force("link", d3.forceLink(data.links)
            .id((d: any) => d.id)
            .distance(180)) 
      .force("charge", d3.forceManyBody().strength(-1000)) 
      .force("collide", d3.forceCollide().radius(70)) 
      .force("x", d3.forceX((d: any) => xScale(d.year)).strength(0.5)) 
      .force("y", d3.forceY(height / 2).strength(0.1));

    // Markers for different link types
    const defs = svg.append("defs");
    
    // Extension Arrow (Green)
    defs.append("marker")
        .attr("id", "arrowhead-extension")
        .attr("viewBox", "-0 -5 10 10")
        .attr("refX", 28)
        .attr("refY", 0)
        .attr("orient", "auto")
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .append("svg:path")
        .attr("d", "M 0,-5 L 10 ,0 L 0,5")
        .attr("fill", "#10b981") // Emerald 500
        .style("stroke", "none");

    // Critique Arrow (Red)
    defs.append("marker")
        .attr("id", "arrowhead-critique")
        .attr("viewBox", "-0 -5 10 10")
        .attr("refX", 28)
        .attr("refY", 0)
        .attr("orient", "auto")
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .append("svg:path")
        .attr("d", "M 0,-5 L 10 ,0 L 0,5")
        .attr("fill", "#e11d48") // Rose 600
        .style("stroke", "none");

    // Baseline Arrow (Gray)
    defs.append("marker")
        .attr("id", "arrowhead-baseline")
        .attr("viewBox", "-0 -5 10 10")
        .attr("refX", 28)
        .attr("refY", 0)
        .attr("orient", "auto")
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .append("svg:path")
        .attr("d", "M 0,-5 L 10 ,0 L 0,5")
        .attr("fill", "#94a3b8") // Slate 400
        .style("stroke", "none");

    // Draw Links
    const link = g.append("g")
      .attr("class", "links")
      .selectAll("line")
      .data(data.links)
      .enter().append("line")
      .attr("stroke-width", (d) => d.type === 'critique' ? 3 : 2)
      .attr("stroke", (d) => {
          if (d.type === 'critique') return "#e11d48"; // Red
          if (d.type === 'extension') return "#10b981"; // Green
          return "#cbd5e1"; // Gray (Baseline)
      })
      .attr("stroke-dasharray", (d) => d.type === 'baseline' ? "4,4" : "none")
      .attr("marker-end", (d) => {
          if (d.type === 'critique') return "url(#arrowhead-critique)";
          if (d.type === 'extension') return "url(#arrowhead-extension)";
          return "url(#arrowhead-baseline)";
      })
      .style("cursor", "pointer")
      .on("click", (event, d) => {
        const s = typeof d.source === 'object' ? d.source : data.nodes.find(n => n.id === d.source);
        const t = typeof d.target === 'object' ? d.target : data.nodes.find(n => n.id === d.target);
        if (s && t) onLinkClick(d, s as Paper, t as Paper);
      });

    // Hover effect
    link.on("mouseover", function() { d3.select(this).attr("stroke-width", 5); })
        .on("mouseout", function(e, d: any) { d3.select(this).attr("stroke-width", d.type === 'critique' ? 3 : 2); });

    // Draw Nodes
    const node = g.append("g")
      .attr("class", "nodes")
      .selectAll("g")
      .data(data.nodes)
      .enter().append("g")
      .call(d3.drag()
          .on("start", dragstarted)
          .on("drag", dragged)
          .on("end", dragended) as any
      );

    // Node Circles
    node.append("circle")
      .attr("r", 20)
      .attr("fill", (d) => METHODOLOGY_COLORS[d.methodology] || METHODOLOGY_COLORS["Default"])
      .attr("stroke", "#fff")
      .attr("stroke-width", 3)
      .style("cursor", "pointer")
      .style("filter", "drop-shadow(0px 3px 3px rgba(0,0,0,0.15))")
      .on("click", (e, d) => {
          e.stopPropagation();
          onNodeClick(d);
      });

    // Labels
    node.append("text")
      .attr("dy", 38)
      .attr("text-anchor", "middle")
      .text(d => d.year)
      .attr("font-size", "10px")
      .attr("fill", "#64748b")
      .attr("font-weight", "bold");
    
    node.append("text")
      .attr("dy", -30)
      .attr("text-anchor", "middle")
      .text(d => d.title.length > 15 ? d.title.substring(0, 15) + '...' : d.title)
      .attr("font-size", "11px")
      .attr("fill", "#1e293b")
      .attr("font-weight", "600")
      .attr("paint-order", "stroke")
      .attr("stroke", "rgba(255,255,255,0.9)")
      .attr("stroke-width", "3px")
      .attr("stroke-linecap", "butt")
      .attr("stroke-linejoin", "miter");

    // Timeline Axis
    const axisYears = d3.range(minYear, maxYear + 1);
    if (axisYears.length < 30) {
        axisYears.forEach(year => {
            g.append("line")
                .attr("x1", xScale(year))
                .attr("x2", xScale(year))
                .attr("y1", -5000)
                .attr("y2", 5000)
                .attr("stroke", "#f1f5f9")
                .attr("stroke-width", 1.5)
                .attr("stroke-dasharray", "4,4")
                .lower();
            
            g.append("text")
                .attr("x", xScale(year))
                .attr("y", height - 40)
                .attr("text-anchor", "middle")
                .text(year)
                .attr("fill", "#cbd5e1")
                .attr("font-size", "12px")
                .attr("font-weight", "bold");
        });
    }

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    function dragstarted(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: any, d: any) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: any, d: any) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    setTimeout(() => {
         svg.transition().duration(750).call(
            zoom.transform as any, 
            d3.zoomIdentity.translate(width / 2 - (xScale(minYear) + xScale(maxYear))/2 + width/4, 0).scale(0.85)
        );
    }, 500);

    return () => {
      simulation.stop();
    };
  }, [data, dimensions]);

  return (
    <div ref={wrapperRef} className="w-full h-full relative bg-slate-50/50 overflow-hidden cursor-move">
        <div className="absolute top-4 left-4 bg-white/95 p-4 rounded-xl shadow-sm border border-slate-200 backdrop-blur-sm z-10 pointer-events-none min-w-[200px]">
             <h3 className="text-xs font-bold text-slate-400 uppercase mb-3 tracking-wider">범례 (Legend)</h3>
             
             <div className="flex items-center gap-3 mb-2">
                <span className="w-6 h-0.5 bg-emerald-500"></span>
                <span className="text-xs font-bold text-slate-700">방법론 계승/발전 (Extension)</span>
            </div>
            <div className="flex items-center gap-3 mb-2">
                <span className="w-6 h-0.5 bg-rose-600"></span>
                <span className="text-xs font-bold text-rose-600">반박/한계점 지적 (Critique)</span>
            </div>
             <div className="flex items-center gap-3 mb-3">
                <span className="w-6 h-0.5 border-t-2 border-slate-400 border-dashed"></span>
                <span className="text-xs font-medium text-slate-500">단순 인용 (Reference)</span>
            </div>
            
            <div className="h-px bg-slate-100 w-full my-3"></div>
            
            <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-2">연구 방법론</h4>
            {Object.entries(METHODOLOGY_COLORS).filter(([k]) => k !== 'Default').slice(0, 5).map(([key, color]) => (
                <div key={key} className="flex items-center gap-2 mb-1.5">
                    <span className="w-2 h-2 rounded-full" style={{backgroundColor: color}}></span>
                    <span className="text-[10px] font-medium text-slate-600">{key}</span>
                </div>
            ))}
        </div>
      <svg ref={svgRef} width={dimensions.width} height={dimensions.height} className="block w-full h-full" />
    </div>
  );
};

export default GraphVisualization;
