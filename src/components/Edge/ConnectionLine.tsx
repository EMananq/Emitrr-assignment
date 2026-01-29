import React from 'react';
import { WorkflowNode, NodePositions } from '../../types/workflow';
import { getConnectionPath, NODE_WIDTH, NODE_HEIGHT } from '../../utils/layoutCalculator';
import './Edge.css';

interface LineProps {
    from: WorkflowNode;
    to: WorkflowNode;
    positions: NodePositions;
}

const ConnectionLine: React.FC<LineProps> = ({ from, to, positions }) => {
    const fromPos = positions[from.id];
    const toPos = positions[to.id];

    if (!fromPos || !toPos) return null;

    const path = getConnectionPath(fromPos, toPos, NODE_WIDTH, NODE_HEIGHT);

    // midpoint for branch labels
    const midX = (fromPos.x + NODE_WIDTH + toPos.x) / 2;
    const midY = (fromPos.y + NODE_HEIGHT / 2 + toPos.y + NODE_HEIGHT / 2) / 2;

    return (
        <g>
            <path className="edge-path" d={path} />
            <circle
                cx={toPos.x - 2}
                cy={toPos.y + NODE_HEIGHT / 2}
                r={4}
                className="edge-arrow"
            />
            {to.branchLabel && (
                <>
                    <rect x={midX - 20} y={midY - 10} width={40} height={20} rx={4} className="edge-label-bg" />
                    <text x={midX} y={midY} className="edge-label">
                        {to.branchLabel === 'true' ? 'True' : 'False'}
                    </text>
                </>
            )}
        </g>
    );
};

interface LayerProps {
    nodes: Record<string, WorkflowNode>;
    positions: NodePositions;
}

export const EdgeLayer: React.FC<LayerProps> = ({ nodes, positions }) => {
    // collect all parent-child edges
    const edges: { from: WorkflowNode; to: WorkflowNode }[] = [];

    Object.values(nodes).forEach((node) => {
        node.childIds.forEach((childId) => {
            const child = nodes[childId];
            if (child) edges.push({ from: node, to: child });
        });
    });

    return (
        <svg className="edge-layer">
            <defs>
                <marker id="arrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                    <polygon points="0 0, 10 3.5, 0 7" fill="var(--edge-color)" />
                </marker>
            </defs>
            {edges.map(({ from, to }) => (
                <ConnectionLine key={`${from.id}-${to.id}`} from={from} to={to} positions={positions} />
            ))}
        </svg>
    );
};

export default EdgeLayer;
