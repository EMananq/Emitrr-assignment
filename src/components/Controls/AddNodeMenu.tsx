import React from 'react';
import { NodeType, AddNodeContext } from '../../types/workflow';
import './AddNodeMenu.css';

interface Props {
    context: AddNodeContext;
    onSelect: (type: NodeType) => void;
    onClose: () => void;
}

const options = [
    { type: 'action' as NodeType, name: 'Action', desc: 'A single step or task', icon: '⚡' },
    { type: 'branch' as NodeType, name: 'Condition', desc: 'If/Else decision', icon: '◇' },
    { type: 'end' as NodeType, name: 'End', desc: 'Final step', icon: '■' },
];

export const AddNodeMenu: React.FC<Props> = ({ context, onSelect, onClose }) => {
    return (
        <>
            <div className="add-menu-overlay" onClick={onClose} />
            <div className="add-menu" style={{ left: context.position.x, top: context.position.y - 60 }}>
                <div className="add-menu__title">Add Node</div>
                {options.map((opt) => (
                    <button key={opt.type} className="add-menu__item" onClick={() => onSelect(opt.type)}>
                        <div className={`add-menu__icon add-menu__icon--${opt.type}`}>{opt.icon}</div>
                        <div className="add-menu__text">
                            <span className="add-menu__name">{opt.name}</span>
                            <span className="add-menu__desc">{opt.desc}</span>
                        </div>
                    </button>
                ))}
            </div>
        </>
    );
};

export default AddNodeMenu;
