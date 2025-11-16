import { QuestionnaireData, Gender } from '@/types/genogram.types';

interface GenogramRendererProps {
  data: QuestionnaireData;
  width?: number;
  height?: number;
}

interface Node {
  id: string;
  name: string;
  gender: Gender;
  isAlive: boolean;
  x: number;
  y: number;
  generation: number;
}

interface Connection {
  from: string;
  to: string;
  type: 'couple' | 'parent-child';
  style?: 'married' | 'divorced' | 'separated';
}

export function GenogramRenderer({ data, width = 1000, height = 700 }: GenogramRendererProps) {
  const SYMBOL_SIZE = 50;
  const GENERATION_GAP = 150;
  const PERSON_GAP = 100;
  
  // Parse questionnaire data into nodes and connections
  const { nodes, connections } = parseData(data);
  
  // Calculate layout
  const positionedNodes = calculateLayout(nodes, width, GENERATION_GAP, PERSON_GAP);
  
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
          <polygon points="0 0, 10 3.5, 0 7" fill="#000" />
        </marker>
      </defs>
      
      {/* Render connections first (so they appear behind symbols) */}
      {connections.map((conn, idx) => {
        const fromNode = positionedNodes.find(n => n.id === conn.from);
        const toNode = positionedNodes.find(n => n.id === conn.to);
        if (!fromNode || !toNode) return null;
        
        if (conn.type === 'couple') {
          return renderCoupleConnection(fromNode, toNode, conn.style, idx);
        } else {
          return renderParentChildConnection(fromNode, toNode, idx);
        }
      })}
      
      {/* Render person symbols */}
      {positionedNodes.map((node) => (
        <g key={node.id}>
          {renderSymbol(node, SYMBOL_SIZE)}
          <text
            x={node.x}
            y={node.y + SYMBOL_SIZE + 15}
            textAnchor="middle"
            fontSize="12"
            fontWeight="500"
          >
            {node.name || 'Unknown'}
          </text>
        </g>
      ))}
      
      {/* Legend */}
      <g transform="translate(20, 20)">
        <text fontSize="14" fontWeight="bold">Legend:</text>
        
        <rect x="0" y="25" width="30" height="30" fill="white" stroke="#000" strokeWidth="2" />
        <text x="40" y="45" fontSize="12">Male</text>
        
        <circle cx="15" cy="75" r="15" fill="white" stroke="#000" strokeWidth="2" />
        <text x="40" y="80" fontSize="12">Female</text>
        
        <polygon points="15,110 30,125 15,140 0,125" fill="white" stroke="#000" strokeWidth="2" />
        <text x="40" y="130" fontSize="12">Non-binary</text>
        
        <line x1="0" y1="160" x2="30" y2="160" stroke="#000" strokeWidth="2" />
        <text x="40" y="165" fontSize="12">Married</text>
        
        <g>
          <line x1="0" y1="185" x2="30" y2="185" stroke="#000" strokeWidth="2" />
          <line x1="10" y1="180" x2="20" y2="190" stroke="#000" strokeWidth="2" />
          <line x1="10" y1="190" x2="20" y2="180" stroke="#000" strokeWidth="2" />
          <text x="40" y="190" fontSize="12">Divorced</text>
        </g>
        
        <g>
          <rect x="0" y="205" width="30" height="30" fill="white" stroke="#000" strokeWidth="2" />
          <line x1="0" y1="205" x2="30" y2="235" stroke="#000" strokeWidth="2" />
          <text x="40" y="225" fontSize="12">Deceased</text>
        </g>
      </g>
    </svg>
  );
}

function parseData(data: QuestionnaireData): { nodes: Node[]; connections: Connection[] } {
  const nodes: Node[] = [];
  const connections: Connection[] = [];
  let idCounter = 0;
  
  // Self (generation 2 in 3-gen, generation 3 in 4-gen)
  const selfGen = data.generations === 3 ? 2 : 3;
  const selfId = `self-${idCounter++}`;
  nodes.push({
    id: selfId,
    name: data.self.fullName || 'Self',
    gender: data.self.gender,
    isAlive: data.self.isAlive,
    x: 0,
    y: 0,
    generation: selfGen,
  });
  
  // Siblings
  data.siblings?.forEach((sibling, idx) => {
    const sibId = `sibling-${idCounter++}`;
    nodes.push({
      id: sibId,
      name: sibling.fullName || `Sibling ${idx + 1}`,
      gender: sibling.gender,
      isAlive: sibling.isAlive,
      x: 0,
      y: 0,
      generation: selfGen,
    });
  });
  
  // Parents
  const parentGen = selfGen - 1;
  let motherId: string | undefined;
  let fatherId: string | undefined;
  
  if (data.mother) {
    motherId = `mother-${idCounter++}`;
    nodes.push({
      id: motherId,
      name: data.mother.fullName || 'Mother',
      gender: data.mother.gender,
      isAlive: data.mother.isAlive,
      x: 0,
      y: 0,
      generation: parentGen,
    });
    connections.push({ from: motherId, to: selfId, type: 'parent-child' });
  }
  
  if (data.father) {
    fatherId = `father-${idCounter++}`;
    nodes.push({
      id: fatherId,
      name: data.father.fullName || 'Father',
      gender: data.father.gender,
      isAlive: data.father.isAlive,
      x: 0,
      y: 0,
      generation: parentGen,
    });
    connections.push({ from: fatherId, to: selfId, type: 'parent-child' });
  }
  
  // Parents' relationship
  if (motherId && fatherId && data.parentsRelationship) {
    connections.push({
      from: motherId,
      to: fatherId,
      type: 'couple',
      style: data.parentsRelationship.type as any,
    });
  }
  
  // Grandparents (if 4 generations)
  if (data.generations === 4) {
    const grandparentGen = parentGen - 1;
    
    if (data.maternalGrandmother) {
      const id = `mat-grandmother-${idCounter++}`;
      nodes.push({
        id,
        name: data.maternalGrandmother.fullName || 'Maternal Grandmother',
        gender: data.maternalGrandmother.gender,
        isAlive: data.maternalGrandmother.isAlive,
        x: 0,
        y: 0,
        generation: grandparentGen,
      });
      if (motherId) {
        connections.push({ from: id, to: motherId, type: 'parent-child' });
      }
    }
    
    if (data.maternalGrandfather) {
      const id = `mat-grandfather-${idCounter++}`;
      nodes.push({
        id,
        name: data.maternalGrandfather.fullName || 'Maternal Grandfather',
        gender: data.maternalGrandfather.gender,
        isAlive: data.maternalGrandfather.isAlive,
        x: 0,
        y: 0,
        generation: grandparentGen,
      });
      if (motherId) {
        connections.push({ from: id, to: motherId, type: 'parent-child' });
      }
    }
    
    if (data.paternalGrandmother) {
      const id = `pat-grandmother-${idCounter++}`;
      nodes.push({
        id,
        name: data.paternalGrandmother.fullName || 'Paternal Grandmother',
        gender: data.paternalGrandmother.gender,
        isAlive: data.paternalGrandmother.isAlive,
        x: 0,
        y: 0,
        generation: grandparentGen,
      });
      if (fatherId) {
        connections.push({ from: id, to: fatherId, type: 'parent-child' });
      }
    }
    
    if (data.paternalGrandfather) {
      const id = `pat-grandfather-${idCounter++}`;
      nodes.push({
        id,
        name: data.paternalGrandfather.fullName || 'Paternal Grandfather',
        gender: data.paternalGrandfather.gender,
        isAlive: data.paternalGrandfather.isAlive,
        x: 0,
        y: 0,
        generation: grandparentGen,
      });
      if (fatherId) {
        connections.push({ from: id, to: fatherId, type: 'parent-child' });
      }
    }
  }
  
  // Partners and children
  data.partners?.forEach((partner, pIdx) => {
    const partnerId = `partner-${idCounter++}`;
    nodes.push({
      id: partnerId,
      name: partner.fullName || `Partner ${pIdx + 1}`,
      gender: partner.gender,
      isAlive: partner.isAlive,
      x: 0,
      y: 0,
      generation: selfGen,
    });
    
    connections.push({
      from: selfId,
      to: partnerId,
      type: 'couple',
      style: partner.relationshipType as any,
    });
    
    // Children
    partner.children?.forEach((child, cIdx) => {
      const childId = `child-${idCounter++}`;
      nodes.push({
        id: childId,
        name: child.fullName || `Child ${cIdx + 1}`,
        gender: child.gender,
        isAlive: child.isAlive,
        x: 0,
        y: 0,
        generation: selfGen + 1,
      });
      
      connections.push({ from: selfId, to: childId, type: 'parent-child' });
      connections.push({ from: partnerId, to: childId, type: 'parent-child' });
    });
  });
  
  return { nodes, connections };
}

function calculateLayout(nodes: Node[], width: number, genGap: number, personGap: number): Node[] {
  // Group by generation
  const generations = new Map<number, Node[]>();
  nodes.forEach(node => {
    if (!generations.has(node.generation)) {
      generations.set(node.generation, []);
    }
    generations.get(node.generation)!.push(node);
  });
  
  // Calculate positions
  const positioned: Node[] = [];
  const sortedGens = Array.from(generations.keys()).sort();
  
  sortedGens.forEach((gen, idx) => {
    const genNodes = generations.get(gen)!;
    const y = 80 + idx * genGap;
    const totalWidth = (genNodes.length - 1) * personGap;
    const startX = (width - totalWidth) / 2;
    
    genNodes.forEach((node, nodeIdx) => {
      positioned.push({
        ...node,
        x: startX + nodeIdx * personGap,
        y,
      });
    });
  });
  
  return positioned;
}

function renderSymbol(node: Node, size: number) {
  const halfSize = size / 2;
  
  if (node.gender === 'male') {
    return (
      <g>
        <rect
          x={node.x - halfSize}
          y={node.y - halfSize}
          width={size}
          height={size}
          fill="white"
          stroke="#000"
          strokeWidth="2"
        />
        {!node.isAlive && (
          <line
            x1={node.x - halfSize}
            y1={node.y - halfSize}
            x2={node.x + halfSize}
            y2={node.y + halfSize}
            stroke="#000"
            strokeWidth="2"
          />
        )}
      </g>
    );
  } else if (node.gender === 'female') {
    return (
      <g>
        <circle
          cx={node.x}
          cy={node.y}
          r={halfSize}
          fill="white"
          stroke="#000"
          strokeWidth="2"
        />
        {!node.isAlive && (
          <line
            x1={node.x - halfSize}
            y1={node.y - halfSize}
            x2={node.x + halfSize}
            y2={node.y + halfSize}
            stroke="#000"
            strokeWidth="2"
          />
        )}
      </g>
    );
  } else {
    // Non-binary: diamond
    return (
      <g>
        <polygon
          points={`${node.x},${node.y - halfSize} ${node.x + halfSize},${node.y} ${node.x},${node.y + halfSize} ${node.x - halfSize},${node.y}`}
          fill="white"
          stroke="#000"
          strokeWidth="2"
        />
        {!node.isAlive && (
          <line
            x1={node.x - halfSize}
            y1={node.y}
            x2={node.x + halfSize}
            y2={node.y}
            stroke="#000"
            strokeWidth="2"
          />
        )}
      </g>
    );
  }
}

function renderCoupleConnection(from: Node, to: Node, style: string | undefined, key: number) {
  const y = (from.y + to.y) / 2;
  
  return (
    <g key={`couple-${key}`}>
      <line
        x1={from.x}
        y1={y}
        x2={to.x}
        y2={y}
        stroke="#000"
        strokeWidth="2"
      />
      {style === 'divorced' && (
        <>
          <line
            x1={(from.x + to.x) / 2 - 10}
            y1={y - 10}
            x2={(from.x + to.x) / 2}
            y2={y + 10}
            stroke="#000"
            strokeWidth="2"
          />
          <line
            x1={(from.x + to.x) / 2}
            y1={y - 10}
            x2={(from.x + to.x) / 2 + 10}
            y2={y + 10}
            stroke="#000"
            strokeWidth="2"
          />
        </>
      )}
      {style === 'separated' && (
        <line
          x1={(from.x + to.x) / 2}
          y1={y - 10}
          x2={(from.x + to.x) / 2}
          y2={y + 10}
          stroke="#000"
          strokeWidth="2"
        />
      )}
    </g>
  );
}

function renderParentChildConnection(from: Node, to: Node, key: number) {
  return (
    <line
      key={`parent-child-${key}`}
      x1={from.x}
      y1={from.y + 25}
      x2={to.x}
      y2={to.y - 25}
      stroke="#000"
      strokeWidth="1.5"
    />
  );
}
