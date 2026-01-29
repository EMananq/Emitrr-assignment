import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { WorkflowNode, NodeType, AddNodeContext } from '../../types/workflow';
import { calculateLayout } from '../../utils/layoutCalculator';
import { BaseNode } from '../Node/BaseNode';
import { EdgeLayer } from '../Edge/ConnectionLine';
import { AddNodeMenu } from '../Controls/AddNodeMenu';
import { Toolbar } from '../Controls/Toolbar';
import './WorkflowCanvas.css';

interface Props {
    nodes: Record<string, WorkflowNode>;
    rootId: string;
    onAddNode: (parentId: string, type: NodeType, branchLabel?: string) => void;
    onDeleteNode: (nodeId: string) => void;
    onUpdateLabel: (nodeId: string, label: string) => void;
    onSave: () => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
}

export const WorkflowCanvas: React.FC<Props> = ({
    nodes,
    rootId,
    onAddNode,
    onDeleteNode,
    onUpdateLabel,
    onSave,
    onUndo,
    onRedo,
    canUndo,
    canRedo,
}) => {
    const [menuContext, setMenuContext] = useState<AddNodeContext | null>(null);
    const [size, setSize] = useState({ w: 1200, h: 800 });

    // resize handler
    useEffect(() => {
        const onResize = () => setSize({ w: window.innerWidth, h: window.innerHeight });
        onResize();
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, []);

    const layout = useMemo(() => calculateLayout(nodes, rootId), [nodes, rootId]);

    // keyboard shortcuts
    const onKeyDown = useCallback((e: KeyboardEvent) => {
        if (e.ctrlKey || e.metaKey) {
            if (e.key === 'z') {
                e.preventDefault();
                e.shiftKey ? onRedo() : onUndo();
            } else if (e.key === 'y') {
                e.preventDefault();
                onRedo();
            } else if (e.key === 's') {
                e.preventDefault();
                onSave();
            }
        }
    }, [onUndo, onRedo, onSave]);

    useEffect(() => {
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [onKeyDown]);

    const openMenu = (ctx: AddNodeContext) => setMenuContext(ctx);
    const closeMenu = () => setMenuContext(null);

    const selectNodeType = (type: NodeType) => {
        if (menuContext) {
            onAddNode(menuContext.parentId, type, menuContext.branchLabel);
            closeMenu();
        }
    };

    // traverse nodes in order
    const nodeList = useMemo(() => {
        const result: WorkflowNode[] = [];
        const seen = new Set<string>();

        const visit = (id: string) => {
            if (seen.has(id)) return;
            const n = nodes[id];
            if (!n) return;
            seen.add(id);
            result.push(n);
            n.childIds.forEach(visit);
        };

        visit(rootId);
        return result;
    }, [nodes, rootId]);

    return (
        <div className="canvas-container">
            <Toolbar
                onSave={onSave}
                onUndo={onUndo}
                onRedo={onRedo}
                canUndo={canUndo}
                canRedo={canRedo}
            />

            <div
                className="canvas"
                style={{
                    width: Math.max(layout.canvasWidth, size.w),
                    height: Math.max(layout.canvasHeight, size.h),
                }}
            >
                <EdgeLayer nodes={nodes} positions={layout.positions} />

                {nodeList.map((node) => (
                    <BaseNode
                        key={node.id}
                        node={node}
                        position={layout.positions[node.id] || { x: 100, y: 200 }}
                        onDelete={onDeleteNode}
                        onUpdateLabel={onUpdateLabel}
                        onAddNode={openMenu}
                        canDelete={node.type !== 'start'}
                        canAdd={node.type !== 'end'}
                    />
                ))}

                {menuContext && (
                    <AddNodeMenu
                        context={menuContext}
                        onSelect={selectNodeType}
                        onClose={closeMenu}
                    />
                )}
            </div>

            <div className="canvas__instructions">
                <div className="canvas__instruction">
                    <span className="canvas__instruction-key">Double-click</span>
                    <span>Edit label</span>
                </div>
                <div className="canvas__instruction">
                    <span className="canvas__instruction-key">+</span>
                    <span>Add node</span>
                </div>
                <div className="canvas__instruction">
                    <span className="canvas__instruction-key">Ctrl+Z</span>
                    <span>Undo</span>
                </div>
                <div className="canvas__instruction">
                    <span className="canvas__instruction-key">Ctrl+S</span>
                    <span>Save</span>
                </div>
            </div>
        </div>
    );
};

export default WorkflowCanvas;
