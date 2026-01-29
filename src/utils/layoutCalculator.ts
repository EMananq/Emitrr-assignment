import { WorkflowNode, NodePositions } from '../types/workflow';

const NODE_WIDTH = 180;
const NODE_HEIGHT = 80;
const LEVEL_GAP = 250;
const NODE_GAP = 120;

interface LayoutResult {
    positions: NodePositions;
    canvasWidth: number;
    canvasHeight: number;
}

function getSubtreeSize(nodeId: string, nodes: Record<string, WorkflowNode>): number {
    const node = nodes[nodeId];
    if (!node || node.childIds.length === 0) return 1;
    return node.childIds.reduce((sum, id) => sum + getSubtreeSize(id, nodes), 0);
}

export function calculateLayout(nodes: Record<string, WorkflowNode>, rootId: string): LayoutResult {
    const positions: NodePositions = {};
    let maxX = 0;
    let maxY = 0;

    function layout(nodeId: string, depth: number, yStart: number, yEnd: number) {
        const node = nodes[nodeId];
        if (!node) return;

        const x = 100 + depth * LEVEL_GAP;
        const y = (yStart + yEnd) / 2 - NODE_HEIGHT / 2;

        positions[nodeId] = { x, y: Math.max(100, y) };
        maxX = Math.max(maxX, x + NODE_WIDTH);
        maxY = Math.max(maxY, y + NODE_HEIGHT);

        if (node.childIds.length > 0) {
            const range = yEnd - yStart;
            let curr = yStart;

            node.childIds.forEach((childId) => {
                const size = getSubtreeSize(childId, nodes);
                const total = node.childIds.reduce((s, id) => s + getSubtreeSize(id, nodes), 0);
                const h = (size / total) * range;
                layout(childId, depth + 1, curr, curr + h);
                curr += h;
            });
        }
    }

    const totalH = getSubtreeSize(rootId, nodes) * NODE_GAP;
    layout(rootId, 0, 180, 180 + Math.max(totalH, NODE_GAP * 3));

    return {
        positions,
        canvasWidth: Math.max(maxX + 100, 800),
        canvasHeight: Math.max(maxY + 100, 600),
    };
}

export function getConnectionPath(
    from: { x: number; y: number },
    to: { x: number; y: number },
    w = NODE_WIDTH,
    h = NODE_HEIGHT
): string {
    const x1 = from.x + w;
    const y1 = from.y + h / 2;
    const x2 = to.x;
    const y2 = to.y + h / 2;
    const mx = (x1 + x2) / 2;

    return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

export { NODE_WIDTH, NODE_HEIGHT };
