import React from "react";

function TaskItem({ task, onToggle, onDelete }) {
  return (
    <div className={`task-item ${task.completed ? "completed" : ""}`}>
      <input
        type="checkbox"
        className="task-checkbox"
        checked={task.completed}
        onChange={onToggle}
      />
      <span className="task-text">{task.text}</span>
      <button className="task-delete" onClick={onDelete}>
        ×
      </button>
    </div>
  );
}

export default TaskItem;
