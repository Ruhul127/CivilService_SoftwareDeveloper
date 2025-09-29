import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

function App() {
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'pending',
    due_date: ''
  });

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get(`${API_BASE}/tasks/`);
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTask) {
        await axios.put(`${API_BASE}/tasks/${editingTask.id}`, formData);
      } else {
        await axios.post(`${API_BASE}/tasks/`, formData);
      }
      resetForm();
      fetchTasks();
    } catch (error) {
      console.error('Error saving task:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure?')) {
      try {
        await axios.delete(`${API_BASE}/tasks/${id}`);
        fetchTasks();
      } catch (error) {
        console.error('Error deleting task:', error);
      }
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      status: task.status,
      due_date: task.due_date ? task.due_date.slice(0, 16) : ''
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', status: 'pending', due_date: '' });
    setEditingTask(null);
    setShowForm(false);
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const task = tasks.find(t => t.id === taskId);
      await axios.put(`${API_BASE}/tasks/${taskId}`, {
        ...task,
        status: newStatus
      });
      fetchTasks();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <h1>Task Management System</h1>
      
      <button 
        onClick={() => setShowForm(true)}
        style={{ marginBottom: '20px', padding: '10px 20px' }}
      >
        Create New Task
      </button>

      {showForm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
          justifyContent: 'center', alignItems: 'center'
        }}>
          <div style={{
            background: 'white', padding: '20px', borderRadius: '10px',
            width: '90%', maxWidth: '500px'
          }}>
            <h2>{editingTask ? 'Edit Task' : 'Create Task'}</h2>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '10px' }}>
                <label>Title *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>

              <div style={{ marginBottom: '10px' }}>
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px', height: '80px' }}
                />
              </div>

              <div style={{ marginBottom: '10px' }}>
                <label>Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                >
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div style={{ marginBottom: '10px' }}>
                <label>Due Date</label>
                <input
                  type="datetime-local"
                  value={formData.due_date}
                  onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                  style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={resetForm}>Cancel</button>
                <button type="submit">{editingTask ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
        {tasks.map(task => (
          <div key={task.id} style={{
            border: '1px solid #ddd', padding: '15px', borderRadius: '8px',
            backgroundColor: '#f9f9f9'
          }}>
            <h3>{task.title}</h3>
            <p>{task.description}</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <select
                value={task.status}
                onChange={(e) => handleStatusChange(task.id, e.target.value)}
                style={{ padding: '5px' }}
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <span style={{
                padding: '2px 8px', borderRadius: '12px', fontSize: '12px',
                backgroundColor: 
                  task.status === 'completed' ? '#d4edda' :
                  task.status === 'in_progress' ? '#fff3cd' : '#f8d7da'
              }}>
                {task.status}
              </span>
            </div>
            {task.due_date && (
              <p style={{ fontSize: '14px', color: '#666', marginTop: '10px' }}>
                Due: {new Date(task.due_date).toLocaleString()}
              </p>
            )}
            <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
              <button onClick={() => handleEdit(task)}>Edit</button>
              <button onClick={() => handleDelete(task.id)} style={{ backgroundColor: '#dc3545', color: 'white' }}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && (
        <p style={{ textAlign: 'center', color: '#666', marginTop: '50px' }}>
          No tasks found. Create your first task!
        </p>
      )}
    </div>
  );
}

export default App;