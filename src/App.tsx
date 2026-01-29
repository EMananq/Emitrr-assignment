import { WorkflowCanvas } from './components/Canvas/WorkflowCanvas';
import { useWorkflow } from './hooks/useWorkflow';
import './App.css';

function App() {
  const {
    nodes,
    rootId,
    addNode,
    deleteNode,
    updateNodeLabel,
    saveWorkflow,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useWorkflow();

  return (
    <WorkflowCanvas
      nodes={nodes}
      rootId={rootId}
      onAddNode={addNode}
      onDeleteNode={deleteNode}
      onUpdateLabel={updateNodeLabel}
      onSave={saveWorkflow}
      onUndo={undo}
      onRedo={redo}
      canUndo={canUndo}
      canRedo={canRedo}
    />
  );
}

export default App;
