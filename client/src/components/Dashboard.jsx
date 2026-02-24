import React, { useState, useEffect } from "react";
import TaskItem from "./TaskItem";

function Dashboard({ username, token, onLogout, showAlert }) {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Fetch tasks from database on mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch("/tasks", {
        headers: {
          Authorization: token,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setTasks(data);
      } else {
        showAlert("Failed to fetch tasks", "error");
      }
    } catch (error) {
      showAlert("Error fetching tasks", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTask = async () => {
    const text = newTask.trim();
    if (!text) return;

    try {
      const response = await fetch("/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify({ text }),
      });

      if (response.ok) {
        const newTaskFromDb = await response.json();
        setTasks([newTaskFromDb, ...tasks]);
        setNewTask("");
      } else {
        const data = await response.json();
        showAlert(data.error || "Failed to add task", "error");
      }
    } catch (error) {
      showAlert("Error adding task", "error");
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleAddTask();
    }
  };

  const handleToggleTask = async (taskId, currentCompleted) => {
    try {
      const response = await fetch(`/tasks/${taskId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
        body: JSON.stringify({ completed: !currentCompleted }),
      });

      if (response.ok) {
        const updatedTask = await response.json();
        setTasks(
          tasks.map((task) => (task._id === taskId ? updatedTask : task)),
        );
      } else {
        showAlert("Failed to update task", "error");
      }
    } catch (error) {
      showAlert("Error updating task", "error");
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      const response = await fetch(`/tasks/${taskId}`, {
        method: "DELETE",
        headers: {
          Authorization: token,
        },
      });

      if (response.ok) {
        setTasks(tasks.filter((task) => task._id !== taskId));
      } else {
        showAlert("Failed to delete task", "error");
      }
    } catch (error) {
      showAlert("Error deleting task", "error");
    }
  };

  return (
    <div className="dashboard visible">
      <div className="user-info">
        <div className="user-avatar">{username.charAt(0).toUpperCase()}</div>
        <div className="user-details">
          <h3>Welcome, {username}!</h3>
          <p>You are authenticated</p>
        </div>
      </div>

      <div className="tasks-section">
        <div className="tasks-header">
          <h2>My Tasks</h2>
          <button className="btn btn-danger logout-btn" onClick={onLogout}>
            Logout
          </button>
        </div>

        <div className="add-task-form">
          <input
            type="text"
            placeholder="Add a new task..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <button className="btn btn-primary add-btn" onClick={handleAddTask}>
            Add
          </button>
        </div>

        <div className="task-list">
          {isLoading ? (
            <p className="empty-tasks">Loading tasks...</p>
          ) : tasks.length === 0 ? (
            <p className="empty-tasks">No tasks yet. Add one above!</p>
          ) : (
            tasks.map((task) => (
              <TaskItem
                key={task._id}
                task={task}
                onToggle={() => handleToggleTask(task._id, task.completed)}
                onDelete={() => handleDeleteTask(task._id)}
              />
            ))
          )}
        </div>
      </div>

      <div className="token-section">
        <h3>Your JWT Token:</h3>
        <div className="token-display">{token}</div>
      </div>
    </div>
  );
}

export default Dashboard;
