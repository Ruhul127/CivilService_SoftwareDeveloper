import pytest
from fastapi.testclient import TestClient
from app import app
import models
import database

client = TestClient(app)

def test_create_task():
    response = client.post("/tasks/", json={
        "title": "Test Task",
        "description": "Test Description",
        "status": "pending"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Test Task"
    assert "id" in data

def test_get_tasks():
    response = client.get("/tasks/")
    assert response.status_code == 200
    assert isinstance(response.json(), list)

def test_get_task():
    # First create a task
    create_response = client.post("/tasks/", json={"title": "Test Task"})
    task_id = create_response.json()["id"]
    
    response = client.get(f"/tasks/{task_id}")
    assert response.status_code == 200
    assert response.json()["id"] == task_id

def test_update_task():
    create_response = client.post("/tasks/", json={"title": "Test Task"})
    task_id = create_response.json()["id"]
    
    response = client.put(f"/tasks/{task_id}", json={"title": "Updated Task"})
    assert response.status_code == 200
    assert response.json()["title"] == "Updated Task"

def test_delete_task():
    create_response = client.post("/tasks/", json={"title": "Test Task"})
    task_id = create_response.json()["id"]
    
    response = client.delete(f"/tasks/{task_id}")
    assert response.status_code == 200
    assert response.json()["message"] == "Task deleted successfully"