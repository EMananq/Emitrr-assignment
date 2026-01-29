import React, { useState, useRef, useEffect } from 'react';
import { WorkflowNode, NodeType, AddNodeContext } from '../../types/workflow';
import './Node.css';

interface BaseNodeProps {
    node: WorkflowNode;
    position: { x: number; y: number };
    onDelete?: (id: string) => void;
    onUpdateLabel: (id: string, label: string) => void;
    onAddNode: (context: AddNodeContext) => void;
    canDelete?: boolean;
    canAdd?: boolean;
}

const icons: Record<NodeType, string> = {
    start: '▶',
    action: '⚡',
    branch: '◇',
    end: '■',
};

export const BaseNode: React.FC<BaseNodeProps> = ({
    node,
    position,
    onDelete,
    onUpdateLabel,
    onAddNode,
    canDelete = true,
    canAdd = true,
}) => {
    const [editing, setEditing] = useState(false);
    const [labelText, setLabelText] = useState(node.label);
    const inputRef = useRef<HTMLInputElement>(null);
    const nodeRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (editing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [editing]);

    useEffect(() => {
        setLabelText(node.label);
    }, [node.label]);

    const startEdit = () => setEditing(true);

    const finishEdit = () => {
        setEditing(false);
        if (labelText.trim() && labelText !== node.label) {
            onUpdateLabel(node.id, labelText.trim());
        } else {
            setLabelText(node.label);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') finishEdit();
        if (e.key === 'Escape') {
            setLabelText(node.label);
            setEditing(false);
        }
    };

    const handleAdd = (e: React.MouseEvent, branch?: string) => {
        e.stopPropagation();
        const rect = nodeRef.current?.getBoundingClientRect();
        if (!rect) return;

        onAddNode({
            parentId: node.id,
            branchLabel: branch,
            position: { x: rect.right + 20, y: rect.top + rect.height / 2 },
        });
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        onDelete?.(node.id);
    };

    return (
        <div
            ref={nodeRef}
            className={`node node--${node.type}`}
            style={{ left: position.x, top: position.y }}
        >
            {node.parentId && <div className="node__connection-point node__connection-point--left" />}

            <div className="node__content">
                <div className="node__header">
                    <div className="node__icon">{icons[node.type]}</div>
                    {editing ? (
                        <input
                            ref={inputRef}
                            type="text"
                            className="node__label-input"
                            value={labelText}
                            onChange={(e) => setLabelText(e.target.value)}
                            onBlur={finishEdit}
                            onKeyDown={handleKeyDown}
                        />
                    ) : (
                        <span className="node__label" onDoubleClick={startEdit} title="Double-click to edit">
                            {node.label}
                        </span>
                    )}
                </div>
                <span className="node__type">{node.type}</span>

                {/* branch nodes show true/false options */}
                {node.type === 'branch' && (
                    <div className="node__branches">
                        <div className="node__branch-row">
                            <span className="node__branch-label node__branch-label--true">True</span>
                            <button className="node__branch-add" onClick={(e) => handleAdd(e, 'true')}>+</button>
                        </div>
                        <div className="node__branch-row">
                            <span className="node__branch-label node__branch-label--false">False</span>
                            <button className="node__branch-add" onClick={(e) => handleAdd(e, 'false')}>+</button>
                        </div>
                    </div>
                )}
            </div>

            {/* delete btn - hidden for start nodes */}
            {canDelete && node.type !== 'start' && (
                <div className="node__actions">
                    <button className="node__action-btn" onClick={handleDelete} title="Delete">✕</button>
                </div>
            )}

            {/* add btn for non-end, non-branch nodes */}
            {canAdd && node.type !== 'end' && node.type !== 'branch' && (
                <button className="node__add-btn" onClick={handleAdd} title="Add node">+</button>
            )}

            {node.type !== 'end' && node.childIds.length > 0 && (
                <div className="node__connection-point node__connection-point--right" />
            )}
        </div>
    );
};

export default BaseNode;
