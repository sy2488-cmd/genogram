import { QuestionnaireData, Gender, PersonData, SiblingData, ParentData, PartnerData } from '@/types/genogram.types';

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
  age?: number;
  x: number;
  y: number;
  generation: number;
  healthIndicators: HealthIndicators;
  role: string;
}

interface HealthIndicators {
  mentalHealth?: string[];
  physicalHealth?: string[];
  alcoholUse?: string;
  drugUse?: string;
  tobaccoUse?: string;
}

interface Connection {
  from: string;
  to: string;
  type: 'couple' | 'parent-child' | 'divorced' | 'separated';
  relationshipType?: string;
}

export function GenogramRenderer({ data, width = 1200, height = 900 }: GenogramRendererProps) {
  const SYMBOL_SIZE = 60;
  const GENERATION_GAP = 180;
  const PERSON_GAP = 120;
  
  // Build the family tree structure
  const { nodes, connections } = buildFamilyTree(data);
  
  // Position nodes
  const positionedNodes = positionNodes(nodes, width, height, GENERATION_GAP, PERSON_GAP);
  
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} style={{ background: 'white' }}>
      <defs>
        {/* Patterns for health indicators */}
        <pattern id="mentalHealth" patternUnits="userSpaceOnUse" width="4" height="4">
          <path d="M-1,1 l2,-2 M0,4 l4,-4 M3,5 l2,-2" stroke="#FF6B6B" strokeWidth="1"/>
        </pattern>
        <pattern id="physicalHealth" patternUnits="userSpaceOnUse" width="4" height="4">
          <circle cx="2" cy="2" r="1" fill="#4ECDC4"/>
        </pattern>
        <pattern id="substanceUse" patternUnits="userSpaceOnUse" width="6" height="6">
          <rect width="3" height="3" fill="#FFE66D"/>
          <rect x="3" y="3" width="3" height="3" fill="#FFE66D"/>
        </pattern>
      </defs>
      
      {/* Render connections */}
      <g className="connections">
        {connections.map((conn, idx) => renderConnection(conn, positionedNodes, idx))}
      </g>
      
      {/* Render people */}
      <g className="people">
        {positionedNodes.map((node) => renderPerson(node, SYMBOL_SIZE))}
      </g>
      
      {/* Legend */}
      {renderLegend(20, height - 280)}
    </svg>
  );
}

function buildFamilyTree(data: QuestionnaireData): { nodes: Node[]; connections: Connection[] } {
  const nodes: Node[] = [];
  const connections: Connection[] = [];
  let idCounter = 0;
  
  // Determine generation levels
  const selfGeneration = data.generations === 3 ? 2 : 3;
  const parentGeneration = selfGeneration - 1;
  const grandparentGeneration = parentGeneration - 1;
  const childGeneration = selfGeneration + 1;
  
  // SELF
  const selfId = `person-${idCounter++}`;
  nodes.push({
    id: selfId,
    name: data.self.fullName || 'Self',
    gender: data.self.gender,
    isAlive: data.self.isAlive,
    age: data.self.age,
    x: 0,
    y: 0,
    generation: selfGeneration,
    healthIndicators: {
      mentalHealth: data.self.healthHistory?.mentalHealth,
      physicalHealth: data.self.healthHistory?.physicalHealth,
      alcoholUse: data.self.healthHistory?.substanceUse?.alcohol,
      drugUse: data.self.healthHistory?.substanceUse?.drugs,
      tobaccoUse: data.self.healthHistory?.substanceUse?.tobacco,
    },
    role: 'self',
  });
  
  // PARENTS
  let motherId: string | undefined;
  let fatherId: string | undefined;
  
  if (data.mother) {
    motherId = `person-${idCounter++}`;
    nodes.push({
      id: motherId,
      name: data.mother.fullName || 'Mother',
      gender: data.mother.gender,
      isAlive: data.mother.isAlive,
      age: data.mother.age,
      x: 0,
      y: 0,
      generation: parentGeneration,
      healthIndicators: {},
      role: 'mother',
    });
    connections.push({ from: motherId, to: selfId, type: 'parent-child' });
  }
  
  if (data.father) {
    fatherId = `person-${idCounter++}`;
    nodes.push({
      id: fatherId,
      name: data.father.fullName || 'Father',
      gender: data.father.gender,
      isAlive: data.father.isAlive,
      age: data.father.age,
      x: 0,
      y: 0,
      generation: parentGeneration,
      healthIndicators: {},
      role: 'father',
    });
    connections.push({ from: fatherId, to: selfId, type: 'parent-child' });
  }
  
  // Parents' relationship
  if (motherId && fatherId) {
    const relType = data.parentsRelationship?.type || 'married';
    if (relType === 'divorced') {
      connections.push({ from: motherId, to: fatherId, type: 'divorced' });
    } else if (relType === 'separated') {
      connections.push({ from: motherId, to: fatherId, type: 'separated' });
    } else {
      connections.push({ from: motherId, to: fatherId, type: 'couple', relationshipType: relType });
    }
  }
  
  // Mother's new partner (step-parent)
  if (data.mother?.newPartner) {
    const stepParentId = `person-${idCounter++}`;
    nodes.push({
      id: stepParentId,
      name: data.mother.newPartner.fullName || 'Step-parent',
      gender: data.mother.newPartner.gender,
      isAlive: data.mother.newPartner.isAlive,
      age: data.mother.newPartner.age,
      x: 0,
      y: 0,
      generation: parentGeneration,
      healthIndicators: {},
      role: 'step-parent',
    });
    if (motherId) {
      connections.push({ 
        from: motherId, 
        to: stepParentId, 
        type: 'couple',
        relationshipType: data.mother.newPartnerRelationship || 'married'
      });
    }
  }
  
  // Father's new partner (step-parent)
  if (data.father?.newPartner) {
    const stepParentId = `person-${idCounter++}`;
    nodes.push({
      id: stepParentId,
      name: data.father.newPartner.fullName || 'Step-parent',
      gender: data.father.newPartner.gender,
      isAlive: data.father.newPartner.isAlive,
      age: data.father.newPartner.age,
      x: 0,
      y: 0,
      generation: parentGeneration,
      healthIndicators: {},
      role: 'step-parent',
    });
    if (fatherId) {
      connections.push({ 
        from: fatherId, 
        to: stepParentId, 
        type: 'couple',
        relationshipType: data.father.newPartnerRelationship || 'married'
      });
    }
  }
  
  // SIBLINGS
  data.siblings?.forEach((sibling, idx) => {
    const siblingId = `person-${idCounter++}`;
    nodes.push({
      id: siblingId,
      name: sibling.fullName || `Sibling ${idx + 1}`,
      gender: sibling.gender,
      isAlive: sibling.isAlive,
      age: sibling.age,
      x: 0,
      y: 0,
      generation: selfGeneration,
      healthIndicators: {},
      role: `sibling-${sibling.siblingType}`,
    });
    
    // Connect siblings to parents
    if (sibling.siblingType === 'full') {
      if (motherId) connections.push({ from: motherId, to: siblingId, type: 'parent-child' });
      if (fatherId) connections.push({ from: fatherId, to: siblingId, type: 'parent-child' });
    } else if (sibling.siblingType === 'half') {
      if (sibling.sharedParent === 'mother' && motherId) {
        connections.push({ from: motherId, to: siblingId, type: 'parent-child' });
      } else if (sibling.sharedParent === 'father' && fatherId) {
        connections.push({ from: fatherId, to: siblingId, type: 'parent-child' });
      }
    }
  });
  
  // PARTNERS & CHILDREN
  data.partners?.forEach((partner, partnerIdx) => {
    const partnerId = `person-${idCounter++}`;
    nodes.push({
      id: partnerId,
      name: partner.fullName || `Partner ${partnerIdx + 1}`,
      gender: partner.gender,
      isAlive: partner.isAlive,
      age: partner.age,
      x: 0,
      y: 0,
      generation: selfGeneration,
      healthIndicators: {},
      role: 'partner',
    });
    
    // Connect partner to self
    const relType = partner.relationshipType;
    if (relType === 'divorced') {
      connections.push({ from: selfId, to: partnerId, type: 'divorced' });
    } else if (relType === 'separated') {
      connections.push({ from: selfId, to: partnerId, type: 'separated' });
    } else {
      connections.push({ from: selfId, to: partnerId, type: 'couple', relationshipType: relType });
    }
    
    // Children
    partner.children?.forEach((child, childIdx) => {
      const childId = `person-${idCounter++}`;
      nodes.push({
        id: childId,
        name: child.fullName || `Child ${childIdx + 1}`,
        gender: child.gender,
        isAlive: child.isAlive,
        age: child.age,
        x: 0,
        y: 0,
        generation: childGeneration,
        healthIndicators: {},
        role: 'child',
      });
      
      // Connect child to both parents
      connections.push({ from: selfId, to: childId, type: 'parent-child' });
      connections.push({ from: partnerId, to: childId, type: 'parent-child' });
    });
  });
  
  // GRANDPARENTS (if 4 generations)
  if (data.generations === 4) {
    if (data.maternalGrandmother) {
      const id = `person-${idCounter++}`;
      nodes.push({
        id,
        name: data.maternalGrandmother.fullName || 'Maternal Grandmother',
        gender: data.maternalGrandmother.gender,
        isAlive: data.maternalGrandmother.isAlive,
        age: data.maternalGrandmother.age,
        x: 0,
        y: 0,
        generation: grandparentGeneration,
        healthIndicators: {},
        role: 'grandparent',
      });
      if (motherId) connections.push({ from: id, to: motherId, type: 'parent-child' });
    }
    
    if (data.maternalGrandfather) {
      const id = `person-${idCounter++}`;
      nodes.push({
        id,
        name: data.maternalGrandfather.fullName || 'Maternal Grandfather',
        gender: data.maternalGrandfather.gender,
        isAlive: data.maternalGrandfather.isAlive,
        age: data.maternalGrandfather.age,
        x: 0,
        y: 0,
        generation: grandparentGeneration,
        healthIndicators: {},
        role: 'grandparent',
      });
      if (motherId) connections.push({ from: id, to: motherId, type: 'parent-child' });
    }
    
    if (data.paternalGrandmother) {
      const id = `person-${idCounter++}`;
      nodes.push({
        id,
        name: data.paternalGrandmother.fullName || 'Paternal Grandmother',
        gender: data.paternalGrandmother.gender,
        isAlive: data.paternalGrandmother.isAlive,
        age: data.paternalGrandmother.age,
        x: 0,
        y: 0,
        generation: grandparentGeneration,
        healthIndicators: {},
        role: 'grandparent',
      });
      if (fatherId) connections.push({ from: id, to: fatherId, type: 'parent-child' });
    }
    
    if (data.paternalGrandfather) {
      const id = `person-${idCounter++}`;
      nodes.push({
        id,
        name: data.paternalGrandfather.fullName || 'Paternal Grandfather',
        gender: data.paternalGrandfather.gender,
        isAlive: data.paternalGrandfather.isAlive,
        age: data.paternalGrandfather.age,
        x: 0,
        y: 0,
        generation: grandparentGeneration,
        healthIndicators: {},
        role: 'grandparent',
      });
      if (fatherId) connections.push({ from: id, to: fatherId, type: 'parent-child' });
    }
  }
  
  return { nodes, connections };
}

function positionNodes(nodes: Node[], width: number, height: number, generationGap: number, personGap: number): Node[] {
  // Group nodes by generation
  const generations = new Map<number, Node[]>();
  nodes.forEach(node => {
    if (!generations.has(node.generation)) {
      generations.set(node.generation, []);
    }
    generations.get(node.generation)!.push(node);
  });
  
  const sortedGenerations = Array.from(generations.keys()).sort((a, b) => a - b);
  const centerX = width / 2;
  const startY = 100;
  
  // Position each generation
  sortedGenerations.forEach((genLevel, genIndex) => {
    const genNodes = generations.get(genLevel)!;
    const totalWidth = (genNodes.length - 1) * personGap;
    const startX = centerX - totalWidth / 2;
    const y = startY + genIndex * generationGap;
    
    genNodes.forEach((node, nodeIndex) => {
      node.x = startX + nodeIndex * personGap;
      node.y = y;
    });
  });
  
  return nodes;
}

function renderPerson(node: Node, symbolSize: number) {
  const hasHealth = node.healthIndicators.mentalHealth || node.healthIndicators.physicalHealth;
  const hasSubstance = node.healthIndicators.alcoholUse !== 'none' || 
                       node.healthIndicators.drugUse !== 'none' || 
                       node.healthIndicators.tobaccoUse !== 'none';
  
  return (
    <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
      {/* Main symbol */}
      {renderSymbol(node, symbolSize)}
      
      {/* Health indicators - small symbols above */}
      {hasHealth && (
        <g transform={`translate(0, ${-symbolSize / 2 - 15})`}>
          {node.healthIndicators.mentalHealth && node.healthIndicators.mentalHealth.length > 0 && (
            <circle cx="-10" cy="0" r="6" fill="#FF6B6B" stroke="#000" strokeWidth="1">
              <title>Mental Health: {node.healthIndicators.mentalHealth.join(', ')}</title>
            </circle>
          )}
          {node.healthIndicators.physicalHealth && node.healthIndicators.physicalHealth.length > 0 && (
            <circle cx="10" cy="0" r="6" fill="#4ECDC4" stroke="#000" strokeWidth="1">
              <title>Physical Health: {node.healthIndicators.physicalHealth.join(', ')}</title>
            </circle>
          )}
        </g>
      )}
      
      {/* Substance use indicator - small square below */}
      {hasSubstance && (
        <rect 
          x={-6} 
          y={symbolSize / 2 + 5} 
          width="12" 
          height="12" 
          fill="#FFE66D" 
          stroke="#000" 
          strokeWidth="1"
        >
          <title>Substance Use: {[
            node.healthIndicators.alcoholUse !== 'none' && `Alcohol: ${node.healthIndicators.alcoholUse}`,
            node.healthIndicators.drugUse !== 'none' && `Drugs: ${node.healthIndicators.drugUse}`,
            node.healthIndicators.tobaccoUse !== 'none' && `Tobacco: ${node.healthIndicators.tobaccoUse}`
          ].filter(Boolean).join(', ')}</title>
        </rect>
      )}
      
      {/* Name and age */}
      <text 
        y={symbolSize / 2 + 35} 
        textAnchor="middle" 
        fontSize="14" 
        fontWeight="500"
        fill="#000"
      >
        {node.name}
      </text>
      {node.age && (
        <text 
          y={symbolSize / 2 + 50} 
          textAnchor="middle" 
          fontSize="12" 
          fill="#666"
        >
          Age: {node.age}
        </text>
      )}
    </g>
  );
}

function renderSymbol(node: Node, size: number) {
  const halfSize = size / 2;
  
  // Deceased styling
  const strokeStyle = node.isAlive ? { stroke: '#000', strokeWidth: 2.5 } : { stroke: '#000', strokeWidth: 2.5 };
  const fillColor = 'white';
  
  let symbol;
  
  if (node.gender === 'male') {
    // Square for male
    symbol = (
      <rect 
        x={-halfSize} 
        y={-halfSize} 
        width={size} 
        height={size} 
        fill={fillColor}
        {...strokeStyle}
      />
    );
  } else if (node.gender === 'female') {
    // Circle for female
    symbol = (
      <circle 
        cx={0} 
        cy={0} 
        r={halfSize} 
        fill={fillColor}
        {...strokeStyle}
      />
    );
  } else {
    // Diamond for non-binary
    const points = `0,${-halfSize} ${halfSize},0 0,${halfSize} ${-halfSize},0`;
    symbol = (
      <polygon 
        points={points} 
        fill={fillColor}
        {...strokeStyle}
      />
    );
  }
  
  return (
    <g>
      {symbol}
      {/* Deceased indicator - X through symbol */}
      {!node.isAlive && (
        <>
          <line x1={-halfSize} y1={-halfSize} x2={halfSize} y2={halfSize} stroke="#000" strokeWidth="2" />
          <line x1={halfSize} y1={-halfSize} x2={-halfSize} y2={halfSize} stroke="#000" strokeWidth="2" />
        </>
      )}
    </g>
  );
}

function renderConnection(conn: Connection, nodes: Node[], idx: number) {
  const fromNode = nodes.find(n => n.id === conn.from);
  const toNode = nodes.find(n => n.id === conn.to);
  
  if (!fromNode || !toNode) {
    return null;
  }
  
  const key = `conn-${idx}`;
  
  if (conn.type === 'couple' || conn.type === 'divorced' || conn.type === 'separated') {
    // Horizontal line between partners
    const y = fromNode.y;
    const x1 = Math.min(fromNode.x, toNode.x) + 30;
    const x2 = Math.max(fromNode.x, toNode.x) - 30;
    
    if (conn.type === 'divorced') {
      return (
        <g key={key}>
          <line x1={x1} y1={y} x2={x2} y2={y} stroke="#000" strokeWidth="2" />
          <line x1={(x1 + x2) / 2 - 10} y1={y - 10} x2={(x1 + x2) / 2 + 10} y2={y + 10} stroke="#000" strokeWidth="2" />
          <line x1={(x1 + x2) / 2 - 10} y1={y + 10} x2={(x1 + x2) / 2 + 10} y2={y - 10} stroke="#000" strokeWidth="2" />
        </g>
      );
    } else if (conn.type === 'separated') {
      return (
        <g key={key}>
          <line x1={x1} y1={y} x2={x2} y2={y} stroke="#000" strokeWidth="2" strokeDasharray="5,5" />
          <line x1={(x1 + x2) / 2} y1={y - 10} x2={(x1 + x2) / 2} y2={y + 10} stroke="#000" strokeWidth="2" />
        </g>
      );
    } else {
      return <line key={key} x1={x1} y1={y} x2={x2} y2={y} stroke="#000" strokeWidth="2" />;
    }
  } else if (conn.type === 'parent-child') {
    // Vertical line from parent to child
    const midX = (fromNode.x + toNode.x) / 2;
    const midY = (fromNode.y + toNode.y) / 2;
    
    return (
      <g key={key}>
        <line x1={fromNode.x} y1={fromNode.y + 30} x2={fromNode.x} y2={midY} stroke="#000" strokeWidth="2" />
        <line x1={fromNode.x} y1={midY} x2={toNode.x} y2={midY} stroke="#000" strokeWidth="2" />
        <line x1={toNode.x} y1={midY} x2={toNode.x} y2={toNode.y - 30} stroke="#000" strokeWidth="2" />
      </g>
    );
  }
  
  return null;
}

function renderLegend(x: number, y: number) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={-10} y={-10} width="220" height="270" fill="white" stroke="#ccc" strokeWidth="1" />
      
      <text x={0} y={10} fontSize="14" fontWeight="bold">Legend</text>
      
      {/* Gender symbols */}
      <rect x={0} y={25} width="25" height="25" fill="white" stroke="#000" strokeWidth="2" />
      <text x={35} y={42} fontSize="12">Male</text>
      
      <circle cx={12.5} cy={62.5} r={12.5} fill="white" stroke="#000" strokeWidth="2" />
      <text x={35} y={68} fontSize="12">Female</text>
      
      <polygon points="12.5,85 25,97.5 12.5,110 0,97.5" fill="white" stroke="#000" strokeWidth="2" />
      <text x={35} y={103} fontSize="12">Non-binary</text>
      
      {/* Deceased */}
      <g>
        <rect x={0} y={120} width="25" height="25" fill="white" stroke="#000" strokeWidth="2" />
        <line x1={0} y1={120} x2={25} y2={145} stroke="#000" strokeWidth="2" />
        <line x1={25} y1={120} x2={0} y2={145} stroke="#000" strokeWidth="2" />
        <text x={35} y={137} fontSize="12">Deceased</text>
      </g>
      
      {/* Relationships */}
      <line x1={0} y1={160} x2={25} y2={160} stroke="#000" strokeWidth="2" />
      <text x={35} y={165} fontSize="12">Married/Together</text>
      
      <g>
        <line x1={0} y1={180} x2={25} y2={180} stroke="#000" strokeWidth="2" />
        <line x1={10} y1={175} x2={15} y2={185} stroke="#000" strokeWidth="2" />
        <line x1={10} y1={185} x2={15} y2={175} stroke="#000" strokeWidth="2" />
        <text x={35} y={185} fontSize="12">Divorced</text>
      </g>
      
      {/* Health indicators */}
      <circle cx={7} cy={203} r={6} fill="#FF6B6B" stroke="#000" strokeWidth="1" />
      <text x={20} y={208} fontSize="11">Mental Health</text>
      
      <circle cx={7} cy={223} r={6} fill="#4ECDC4" stroke="#000" strokeWidth="1" />
      <text x={20} y={228} fontSize="11">Physical Health</text>
      
      <rect x={1} y={237} width="12" height="12" fill="#FFE66D" stroke="#000" strokeWidth="1" />
      <text x={20} y={248} fontSize="11">Substance Use</text>
    </g>
  );
}
