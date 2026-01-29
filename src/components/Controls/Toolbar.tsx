import React from 'react';
import './Toolbar.css';

interface Props {
    onSave: () => void;
    onUndo: () => void;
    onRedo: () => void;
    canUndo: boolean;
    canRedo: boolean;
}

export const Toolbar: React.FC<Props> = ({ onSave, onUndo, onRedo, canUndo, canRedo }) => {
    return (
        <div className="toolbar">
            <span className="toolbar__title">Workflow Builder</span>

            <div className="toolbar__group">
                <button className="toolbar__btn" onClick={onUndo} disabled={!canUndo} title="Undo (Ctrl+Z)">
                    <span className="toolbar__btn-icon">↩</span> Undo
                </button>
                <button className="toolbar__btn" onClick={onRedo} disabled={!canRedo} title="Redo (Ctrl+Y)">
                    <span className="toolbar__btn-icon">↪</span> Redo
                </button>
            </div>

            <div className="toolbar__divider" />

            <button className="toolbar__btn toolbar__btn--primary" onClick={onSave} title="Save to console">
                <span className="toolbar__btn-icon">💾</span> Save
            </button>
        </div>
    );
};

export default Toolbar;
