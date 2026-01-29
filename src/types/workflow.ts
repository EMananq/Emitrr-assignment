// node types
export type NodeType = 'start' | 'action' | 'branch' | 'end';

export interface WorkflowNode {
  id: string;
  type: NodeType;
  label: string;
  parentId: string | null;
  branchLabel?: string;  // for branch children (true/false)
  childIds: string[];
}

export interface NodePosition {
  x: number;
  y: number;
}

export type NodePositions = Record<string, NodePosition>;

export interface WorkflowState {
  nodes: Record<string, WorkflowNode>;
  rootId: string;
}

export interface HistoryState {
  past: WorkflowState[];
  present: WorkflowState;
  future: WorkflowState[];
}

export interface AddNodeContext {
  parentId: string;
  branchLabel?: string;
  position: { x: number; y: number };
}
