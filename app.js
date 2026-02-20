// Login functionality
if (document.getElementById('loginForm')) {
    document.getElementById('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('errorMessage');
        const loginBtn = document.getElementById('loginBtn');
        const loginBtnText = document.getElementById('loginBtnText');
        const loginBtnLoading = document.getElementById('loginBtnLoading');
        
        // Show loading
        loginBtn.disabled = true;
        loginBtnText.style.display = 'none';
        loginBtnLoading.style.display = 'inline';
        errorDiv.style.display = 'none';
        
        try {
            const response = await fetch(API_ENDPOINTS.login, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // Save token and user info
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                
                // Redirect based on role
                if (data.user.role === 'admin') {
                    window.location.href = 'dashboard.html';
                } else {
                    window.location.href = 'my-tasks.html';
                }
            } else {
                errorDiv.textContent = data.error || 'البريد الإلكتروني أو كلمة المرور غير صحيحة';
                errorDiv.style.display = 'block';
            }
        } catch (error) {
            console.error('Login error:', error);
            errorDiv.textContent = 'حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.';
            errorDiv.style.display = 'block';
        } finally {
            loginBtn.disabled = false;
            loginBtnText.style.display = 'inline';
            loginBtnLoading.style.display = 'none';
        }
    });
}

// Fill login form (for demo accounts)
function fillLogin(email, password) {
    document.getElementById('email').value = email;
    document.getElementById('password').value = password;
}

// Dashboard functionality
if (document.getElementById('dashboard')) {
    checkAuth();
    const user = getCurrentUser();
    
    if (user.role !== 'admin') {
        window.location.href = 'my-tasks.html';
    }
    
    // Load dashboard data
    loadDashboard();
}

async function loadDashboard() {
    try {
        // Load stats
        const statsResponse = await fetch(API_ENDPOINTS.stats, {
            headers: getAuthHeader()
        });
        const stats = await statsResponse.json();
        
        document.getElementById('totalTasks').textContent = stats.total || 0;
        document.getElementById('inProgressTasks').textContent = stats.in_progress || 0;
        document.getElementById('completedTasks').textContent = stats.completed || 0;
        document.getElementById('onHoldTasks').textContent = stats.on_hold || 0;
        document.getElementById('completionRate').textContent = stats.completion_rate || 0;
        
        // Load all tasks
        const tasksResponse = await fetch(API_ENDPOINTS.allTasks, {
            headers: getAuthHeader()
        });
        const tasks = await tasksResponse.json();
        
        displayTasks(tasks);
    } catch (error) {
        console.error('Load dashboard error:', error);
        showNotification('حدث خطأ في تحميل البيانات', 'error');
    }
}

function displayTasks(tasks) {
    const tbody = document.getElementById('tasksTableBody');
    
    if (tasks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align: center;">لا توجد مهام</td></tr>';
        return;
    }
    
    tbody.innerHTML = tasks.map(task => `
        <tr>
            <td>${task.task_id}</td>
            <td>${task.task_name}</td>
            <td>${task.supervisor_name || task.supervisor_email || '-'}</td>
            <td>${formatDate(task.due_date)}</td>
            <td><span class="badge ${getStatusBadge(task.status)}">${task.status}</span></td>
            <td><span class="badge ${getPriorityBadge(task.priority)}">${task.priority}</span></td>
            <td>${task.completion_percentage || 0}%</td>
        </tr>
    `).join('');
}

// My Tasks functionality
if (document.getElementById('myTasks')) {
    checkAuth();
    loadMyTasks();
}

async function loadMyTasks() {
    try {
        const user = getCurrentUser();
        document.getElementById('userName').textContent = user.name;
        
        // Load stats
        const statsResponse = await fetch(API_ENDPOINTS.stats, {
            headers: getAuthHeader()
        });
        const stats = await statsResponse.json();
        
        document.getElementById('myTotalTasks').textContent = stats.total || 0;
        document.getElementById('myInProgressTasks').textContent = stats.in_progress || 0;
        document.getElementById('myCompletedTasks').textContent = stats.completed || 0;
        document.getElementById('myOnHoldTasks').textContent = stats.on_hold || 0;
        
        // Load my tasks
        const tasksResponse = await fetch(API_ENDPOINTS.myTasks, {
            headers: getAuthHeader()
        });
        const tasks = await tasksResponse.json();
        
        displayMyTasks(tasks);
    } catch (error) {
        console.error('Load my tasks error:', error);
        showNotification('حدث خطأ في تحميل المهام', 'error');
    }
}

function displayMyTasks(tasks) {
    const container = document.getElementById('tasksContainer');
    
    if (tasks.length === 0) {
        container.innerHTML = '<div class="no-tasks">لا توجد مهام</div>';
        return;
    }
    
    container.innerHTML = tasks.map(task => `
        <div class="task-card">
            <div class="task-header">
                <h3>${task.task_name}</h3>
                <span class="badge ${getStatusBadge(task.status)}">${task.status}</span>
            </div>
            <div class="task-body">
                <div class="task-info">
                    <span><strong>رقم المهمة:</strong> ${task.task_id}</span>
                    <span><strong>تاريخ الاستحقاق:</strong> ${formatDate(task.due_date)}</span>
                    <span><strong>الأولوية:</strong> <span class="badge ${getPriorityBadge(task.priority)}">${task.priority}</span></span>
                    <span><strong>نسبة الإنجاز:</strong> ${task.completion_percentage || 0}%</span>
                </div>
                ${task.notes ? `<div class="task-notes"><strong>الملاحظات:</strong> ${task.notes}</div>` : ''}
            </div>
            <div class="task-footer">
                <button class="btn btn-sm btn-primary" onclick="openUpdateModal('${task.id}', '${task.status}', ${task.completion_percentage || 0})">
                    تحديث الحالة
                </button>
            </div>
        </div>
    `).join('');
}

// Update task modal
function openUpdateModal(taskId, currentStatus, currentCompletion) {
    const modal = document.getElementById('updateModal');
    document.getElementById('updateTaskId').value = taskId;
    document.getElementById('updateStatus').value = currentStatus;
    document.getElementById('updateCompletion').value = currentCompletion;
    modal.style.display = 'flex';
}

function closeUpdateModal() {
    document.getElementById('updateModal').style.display = 'none';
}

// Update task form
if (document.getElementById('updateTaskForm')) {
    document.getElementById('updateTaskForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const taskId = document.getElementById('updateTaskId').value;
        const status = document.getElementById('updateStatus').value;
        const completion = document.getElementById('updateCompletion').value;
        const notes = document.getElementById('updateNotes').value;
        
        try {
            const response = await fetch(API_ENDPOINTS.updateTask(taskId), {
                method: 'PUT',
                headers: getAuthHeader(),
                body: JSON.stringify({
                    status,
                    completion_percentage: parseInt(completion),
                    notes
                })
            });
            
            if (response.ok) {
                showNotification('تم تحديث المهمة بنجاح', 'success');
                closeUpdateModal();
                loadMyTasks();
            } else {
                const data = await response.json();
                showNotification(data.error || 'حدث خطأ في التحديث', 'error');
            }
        } catch (error) {
            console.error('Update task error:', error);
            showNotification('حدث خطأ في التحديث', 'error');
        }
    });
}

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('updateModal');
    if (event.target === modal) {
        closeUpdateModal();
    }
}
