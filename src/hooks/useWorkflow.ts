import { useReducer, useCallback } from 'react';
import { WorkflowNode, WorkflowState, NodeType, HistoryState } from '../types/workflow';
import { generateId } from '../utils/idGenerator';

// actions for the reducer
type WorkflowAction =
    | { type: 'ADD_NODE'; parentId: string; nodeType: NodeType; branchLabel?: string }
    | { type: 'DELETE_NODE'; nodeId: string }
    | { type: 'UPDATE_LABEL'; nodeId: string; label: string }
    | { type: 'UNDO' }
    | { type: 'REDO' }
    | { type: 'LOAD_STATE'; state: WorkflowState };

function createInitialState(): WorkflowState {
    const startId = generateId();
    return {
        nodes: {
            [startId]: {
                id: startId,
                type: 'start',
                label: 'Start',
                parentId: null,
                childIds: [],
            },
        },
        rootId: startId,
    };
}

// deep clone to avoid mutation issues
function cloneState(state: WorkflowState): WorkflowState {
    return {
        nodes: Object.fromEntries(
            Object.entries(state.nodes).map(([id, node]) => [
                id,
                { ...node, childIds: [...node.childIds] },
            ])
        ),
        rootId: state.rootId,
    };
}

function getDefaultLabel(type: NodeType): string {
    switch (type) {
        case 'start': return 'Start';
        case 'action': return 'Action';
        case 'branch': return 'Condition';
        case 'end': return 'End';
        default: return 'Node';
    }
}

function workflowReducer(history: HistoryState, action: WorkflowAction): HistoryState {
    const { present } = history;

    switch (action.type) {
        case 'ADD_NODE': {
            const newState = cloneState(present);
            const parent = newState.nodes[action.parentId];
            if (!parent) return history;

            const newNodeId = generateId();
            const newNode: WorkflowNode = {
                id: newNodeId,
                type: action.nodeType,
                label: getDefaultLabel(action.nodeType),
                parentId: action.parentId,
                branchLabel: action.branchLabel,
                childIds: [],
            };

            newState.nodes[newNodeId] = newNode;

            // handle different insertion scenarios
            if (parent.type === 'branch' && action.branchLabel) {
                // adding to a branch - just append
                parent.childIds.push(newNodeId);
            } else if (parent.childIds.length === 1) {
                // inserting between parent and existing child
                const existingChildId = parent.childIds[0];
                const existingChild = newState.nodes[existingChildId];

                parent.childIds = [newNodeId];

                // chain the existing child to new node (unless its an end node)
                if (action.nodeType !== 'end') {
                    newNode.childIds = [existingChildId];
                    existingChild.parentId = newNodeId;
                    existingChild.branchLabel = undefined;
                }
            } else {
                parent.childIds.push(newNodeId);
            }

            return {
                past: [...history.past, present],
                present: newState,
                future: [],
            };
        }

        case 'DELETE_NODE': {
            const newState = cloneState(present);
            const node = newState.nodes[action.nodeId];

            // cant delete start node
            if (!node || node.type === 'start') return history;

            const parent = node.parentId ? newState.nodes[node.parentId] : null;

            if (parent) {
                const idx = parent.childIds.indexOf(action.nodeId);
                if (idx !== -1) {
                    parent.childIds.splice(idx, 1);

                    // reconnect children to parent
                    node.childIds.forEach((childId) => {
                        const child = newState.nodes[childId];
                        if (child) {
                            child.parentId = parent.id;
                            child.branchLabel = node.branchLabel;
                            parent.childIds.splice(idx, 0, childId);
                        }
                    });
                }
            }

            delete newState.nodes[action.nodeId];

            return {
                past: [...history.past, present],
                present: newState,
                future: [],
            };
        }

        case 'UPDATE_LABEL': {
            const newState = cloneState(present);
            const node = newState.nodes[action.nodeId];
            if (!node) return history;

            node.label = action.label;

            return {
                past: [...history.past, present],
                present: newState,
                future: [],
            };
        }

        case 'UNDO': {
            if (history.past.length === 0) return history;

            const previous = history.past[history.past.length - 1];
            return {
                past: history.past.slice(0, -1),
                present: previous,
                future: [present, ...history.future],
            };
        }

        case 'REDO': {
            if (history.future.length === 0) return history;

            const next = history.future[0];
            return {
                past: [...history.past, present],
                present: next,
                future: history.future.slice(1),
            };
        }

        case 'LOAD_STATE': {
            return {
                past: [...history.past, present],
                present: action.state,
                future: [],
            };
        }

        default:
            return history;
    }
}

export function useWorkflow() {
    const [history, dispatch] = useReducer(workflowReducer, null, () => ({
        past: [],
        present: createInitialState(),
        future: [],
    }));

    const { present: state, past, future } = history;

    const addNode = useCallback(
        (parentId: string, nodeType: NodeType, branchLabel?: string) => {
            dispatch({ type: 'ADD_NODE', parentId, nodeType, branchLabel });
        },
        []
    );

    const deleteNode = useCallback((nodeId: string) => {
        dispatch({ type: 'DELETE_NODE', nodeId });
    }, []);

    const updateNodeLabel = useCallback((nodeId: string, label: string) => {
        dispatch({ type: 'UPDATE_LABEL', nodeId, label });
    }, []);

    const undo = useCallback(() => dispatch({ type: 'UNDO' }), []);
    const redo = useCallback(() => dispatch({ type: 'REDO' }), []);

    const saveWorkflow = useCallback(() => {
        // just log to console for now
        console.log('--- Workflow Data ---');
        console.log(JSON.stringify(state, null, 2));
        return state;
    }, [state]);

    const loadWorkflow = useCallback((newState: WorkflowState) => {
        dispatch({ type: 'LOAD_STATE', state: newState });
    }, []);

    return {
        nodes: state.nodes,
        rootId: state.rootId,
        addNode,
        deleteNode,
        updateNodeLabel,
        undo,
        redo,
        canUndo: past.length > 0,
        canRedo: future.length > 0,
        saveWorkflow,
        loadWorkflow,
    };
}
