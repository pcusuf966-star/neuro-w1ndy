let isAdmin = false;

// Вход в админ-панель
function loginToAdmin() {
    const password = document.getElementById('password').value;
    
    if (password === ADMIN_PASSWORD) {
        isAdmin = true;
        AppData.currentAdmin = { name: 'Администратор', lastLogin: new Date() };
        
        document.querySelectorAll('.admin-tab').forEach(tab => {
            tab.style.display = 'flex';
        });
        
        switchAdminTab('dashboard');
        updateAdminData();
        
        showMessage('loginMessage', 'Вы успешно вошли в админ-панель!', 'success');
    } else {
        showMessage('loginMessage', 'Неверный пароль!', 'error');
    }
    
    document.getElementById('password').value = '';
}

// Переключение табов админ-панели
function switchAdminTab(tabName) {
    document.querySelectorAll('.admin-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.admin-tab').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(`${tabName}Tab`).classList.add('active');
    document.querySelector(`.admin-tab[data-tab="${tabName}"]`).classList.add('active');
    
    if (tabName === 'posts') {
        loadPostsTable();
        loadFileSelect();
    } else if (tabName === 'files') {
        loadFilesList();
    } else if (tabName === 'comments') {
        loadCommentsTable();
    }
}

// Обновление статистики
function updateStats() {
    document.getElementById('totalPosts').textContent = AppData.posts.length;
    document.getElementById('totalFiles').textContent = AppData.files.length;
    document.getElementById('totalComments').textContent = AppData.comments.length;
    document.getElementById('totalDownloads').textContent = AppData.downloads;
}

// Загрузка таблицы постов
function loadPostsTable() {
    const tableBody = document.getElementById('postsTableBody');
    tableBody.innerHTML = '';
    
    AppData.posts.sort((a, b) => b.id - a.id).forEach(post => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${post.id}</td>
            <td><strong>${post.title}</strong></td>
            <td>${post.category}</td>
            <td>${formatDate(post.date)}</td>
            <td><span class="status-badge status-${post.status}">${post.status === 'published' ? 'Опубликовано' : 'Черновик'}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-view" onclick="viewPost(${post.id})" title="Просмотр">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn-icon btn-edit" onclick="editPost(${post.id})" title="Редактировать">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deletePost(${post.id})" title="Удалить">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Загрузка списка файлов для выбора
function loadFileSelect() {
    const select = document.getElementById('postFile');
    select.innerHTML = '<option value="">Без файла</option>';
    
    AppData.files.sort((a, b) => b.id - a.id).forEach(file => {
        const option = document.createElement('option');
        option.value = file.id;
        option.textContent = `${file.name} (${file.size})`;
        select.appendChild(option);
    });
}

// Загрузка списка файлов
function loadFilesList() {
    const filesList = document.getElementById('filesList');
    filesList.innerHTML = '';
    
    if (AppData.files.length === 0) {
        filesList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-folder-open"></i>
                <p>Нет загруженных файлов</p>
            </div>
        `;
        return;
    }
    
    AppData.files.sort((a, b) => b.id - a.id).forEach(file => {
        const fileItem = document.createElement('div');
        fileItem.className = 'file-item';
        fileItem.innerHTML = `
            <div class="file-info">
                <div class="file-icon">
                    <i class="fas fa-file-${file.type === 'zip' ? 'archive' : 'download'}"></i>
                </div>
                <div class="file-details">
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${file.size} • Загружено: ${formatDate(file.uploadDate)} • Скачиваний: ${file.downloads}</div>
                </div>
            </div>
            <div class="action-buttons">
                <button class="btn-icon btn-view" onclick="downloadFileDirect(${file.id})" title="Скачать">
                    <i class="fas fa-download"></i>
                </button>
                <button class="btn-icon btn-delete" onclick="deleteFile(${file.id})" title="Удалить файл">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        filesList.appendChild(fileItem);
    });
}

// Прямое скачивание файла из админ-панели
function downloadFileDirect(fileId) {
    const file = AppData.files.find(f => f.id === fileId);
    if (!file) return;
    
    if (file.blobUrl) {
        const link = document.createElement('a');
        link.href = file.blobUrl;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        file.downloads++;
        AppData.downloads++;
        saveData();
        loadFilesList();
        updateStats();
    } else if (file.externalUrl) {
        window.open(file.externalUrl, '_blank');
    }
}

// Загрузка таблицы комментариев
function loadCommentsTable() {
    const tableBody = document.getElementById('commentsTableBody');
    tableBody.innerHTML = '';
    
    if (AppData.comments.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; padding: 40px; color: var(--text-muted);">
                    <i class="fas fa-comment-slash" style="font-size: 2rem; margin-bottom: 15px; display: block; opacity: 0.5;"></i>
                    Нет комментариев
                </td>
            </tr>
        `;
        return;
    }
    
    AppData.comments.sort((a, b) => b.id - a.id).forEach(comment => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${comment.id}</td>
            <td><strong>${comment.author}</strong></td>
            <td>${comment.content.substring(0, 50)}${comment.content.length > 50 ? '...' : ''}</td>
            <td>${comment.date}</td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-view" onclick="viewPost(${comment.postId})" title="К посту">
                        <i class="fas fa-external-link-alt"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteComment(${comment.id})" title="Удалить">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Добавление нового поста
function addNewPost() {
    const title = document.getElementById('postTitle').value.trim();
    const category = document.getElementById('postCategory').value;
    const status = document.getElementById('postStatus').value;
    const date = document.getElementById('postDate').value;
    const views = parseInt(document.getElementById('postViews').value) || 0;
    const description = document.getElementById('postDescription').value.trim();
    const content = document.getElementById('postContent').value.trim();
    const neural1 = document.getElementById('postNeural1').value.trim();
    const neural2 = document.getElementById('postNeural2').value.trim();
    const tags = document.getElementById('postTags').value.split(',').map(tag => tag.trim()).filter(tag => tag);
    const fileId = document.getElementById('postFile').value ? parseInt(document.getElementById('postFile').value) : null;
    const fileUrl = document.getElementById('postFileUrl').value.trim() || null;
    
    if (!title || !category || !description || !content) {
        showMessage('postMessage', 'Заполните все обязательные поля!', 'error');
        return;
    }
    
    const neuralNetworks = [];
    if (neural1) neuralNetworks.push(neural1);
    if (neural2) neuralNetworks.push(neural2);
    
    const newPost = {
        id: AppData.posts.length > 0 ? Math.max(...AppData.posts.map(p => p.id)) + 1 : 1,
        category: category.toUpperCase(),
        title: title,
        date: date || new Date().toISOString().split('T')[0],
        views: views,
        status: status,
        tags: tags.length > 0 ? tags : ['Проекты'],
        description: description,
        content: content,
        neuralNetworks: neuralNetworks,
        fileId: fileId,
        fileUrl: fileUrl,
        downloads: 0,
        updateDate: null,
        hasFile: !!(fileId || fileUrl)
    };
    
    AppData.posts.push(newPost);
    saveData();
    
    document.getElementById('addPostForm').reset();
    document.getElementById('postDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('postViews').value = '0';
    
    loadPostsTable();
    renderHomePage();
    updateStats();
    
    showMessage('postMessage', 'Пост успешно добавлен!', 'success');
}

// Сохранение черновика
function saveAsDraft() {
    const title = document.getElementById('postTitle').value.trim();
    if (!title) {
        showMessage('postMessage', 'Введите название поста для сохранения черновика', 'error');
        return;
    }
    
    document.getElementById('postStatus').value = 'draft';
    addNewPost();
}

// Просмотр поста
function viewPost(postId) {
    closeAdminPanel();
    setTimeout(() => {
        showDetailPage(postId);
    }, 300);
}

// Редактирование поста
function editPost(postId) {
    const post = AppData.posts.find(p => p.id === postId);
    if (!post) return;
    
    document.getElementById('postTitle').value = post.title;
    document.getElementById('postCategory').value = post.category;
    document.getElementById('postStatus').value = post.status;
    document.getElementById('postDate').value = post.date;
    document.getElementById('postViews').value = post.views;
    document.getElementById('postDescription').value = post.description;
    document.getElementById('postContent').value = post.content;
    document.getElementById('postNeural1').value = post.neuralNetworks[0] || '';
    document.getElementById('postNeural2').value = post.neuralNetworks[1] || '';
    document.getElementById('postTags').value = post.tags.join(', ');
    document.getElementById('postFile').value = post.fileId || '';
    document.getElementById('postFileUrl').value = post.fileUrl || '';
    
    const form = document.getElementById('addPostForm');
    form.onsubmit = function(e) {
        e.preventDefault();
        updatePost(postId);
    };
    
    const submitBtn = form.querySelector('.submit-btn');
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Обновить пост';
    
    switchAdminTab('posts');
    document.getElementById('addPostForm').scrollIntoView({ behavior: 'smooth' });
    
    showMessage('postMessage', 'Редактирование поста. Заполните форму и нажмите "Обновить пост"', 'info');
}

// Обновление поста
function updatePost(postId) {
    const postIndex = AppData.posts.findIndex(p => p.id === postId);
    if (postIndex === -1) return;
    
    const title = document.getElementById('postTitle').value.trim();
    const category = document.getElementById('postCategory').value;
    const status = document.getElementById('postStatus').value;
    const date = document.getElementById('postDate').value;
    const views = parseInt(document.getElementById('postViews').value) || 0;
    const description = document.getElementById('postDescription').value.trim();
    const content = document.getElementById('postContent').value.trim();
    const neural1 = document.getElementById('postNeural1').value.trim();
    const neural2 = document.getElementById('postNeural2').value.trim();
    const tags = document.getElementById('postTags').value.split(',').map(tag => tag.trim()).filter(tag => tag);
    const fileId = document.getElementById('postFile').value ? parseInt(document.getElementById('postFile').value) : null;
    const fileUrl = document.getElementById('postFileUrl').value.trim() || null;
    
    if (!title || !category || !description || !content) {
        showMessage('postMessage', 'Заполните все обязательные поля!', 'error');
        return;
    }
    
    const neuralNetworks = [];
    if (neural1) neuralNetworks.push(neural1);
    if (neural2) neuralNetworks.push(neural2);
    
    AppData.posts[postIndex] = {
        ...AppData.posts[postIndex],
        category: category.toUpperCase(),
        title: title,
        date: date,
        views: views,
        status: status,
        tags: tags.length > 0 ? tags : ['Проекты'],
        description: description,
        content: content,
        neuralNetworks: neuralNetworks,
        fileId: fileId,
        fileUrl: fileUrl,
        hasFile: !!(fileId || fileUrl),
        updateDate: new Date().toISOString().split('T')[0]
    };
    
    saveData();
    
    document.getElementById('addPostForm').reset();
    document.getElementById('postDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('postViews').value = '0';
    
    const form = document.getElementById('addPostForm');
    form.onsubmit = function(e) {
        e.preventDefault();
        addNewPost();
    };
    
    const submitBtn = form.querySelector('.submit-btn');
    submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Опубликовать пост';
    
    loadPostsTable();
    renderHomePage();
    
    showMessage('postMessage', 'Пост успешно обновлен!', 'success');
}

// Удаление поста
function deletePost(postId) {
    if (!confirm('Вы уверены, что хотите удалить этот пост?')) return;
    
    AppData.posts = AppData.posts.filter(p => p.id !== postId);
    saveData();
    
    loadPostsTable();
    renderHomePage();
    updateStats();
    
    showMessage('postMessage', 'Пост успешно удален!', 'success');
}

// Удаление файла
function deleteFile(fileId) {
    if (!confirm('Вы уверены, что хотите удалить этот файл?')) return;
    
    const postUsingFile = AppData.posts.find(p => p.fileId === fileId);
    if (postUsingFile) {
        showMessage('fileMessage', `Файл используется в посте "${postUsingFile.title}". Сначала удалите связь с постом.`, 'error');
        return;
    }
    
    const file = AppData.files.find(f => f.id === fileId);
    if (file && file.blobUrl) {
        URL.revokeObjectURL(file.blobUrl);
    }
    
    AppData.files = AppData.files.filter(f => f.id !== fileId);
    saveData();
    
    loadFilesList();
    loadFileSelect();
    updateStats();
    
    showMessage('fileMessage', 'Файл успешно удален!', 'success');
}

// Удаление комментария
function deleteComment(commentId) {
    if (!confirm('Вы уверены, что хотите удалить этот комментарий?')) return;
    
    AppData.comments = AppData.comments.filter(c => c.id !== commentId);
    saveData();
    
    loadCommentsTable();
    updateStats();
}

// Загрузка файлов
function uploadFiles() {
    const fileInput = document.getElementById('fileInput');
    const files = fileInput.files;
    
    if (files.length === 0) {
        showMessage('fileMessage', 'Выберите файлы для загрузки', 'error');
        return;
    }
    
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        if (file.size > 50 * 1024 * 1024) {
            showMessage('fileMessage', `Файл "${file.name}" слишком большой (макс. 50MB)`, 'error');
            continue;
        }
        
        const fileId = AppData.files.length > 0 ? Math.max(...AppData.files.map(f => f.id)) + 1 : 1;
        const fileSize = file.size > 1024 * 1024 
            ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` 
            : `${Math.round(file.size / 1024)} KB`;
        
        const blobUrl = URL.createObjectURL(file);
        
        const newFile = {
            id: fileId,
            name: file.name,
            size: fileSize,
            type: file.name.split('.').pop().toLowerCase(),
            uploadDate: new Date().toISOString().split('T')[0],
            downloads: 0,
            blobUrl: blobUrl,
            externalUrl: null
        };
        
        AppData.files.push(newFile);
    }
    
    saveData();
    
    loadFilesList();
    loadFileSelect();
    updateStats();
    
    fileInput.value = '';
    
    showMessage('fileMessage', `Загружено ${files.length} файл(ов)`, 'success');
}

// Обновление данных админ-панели
function updateAdminData() {
    updateStats();
    loadFileSelect();
}

// Показать сообщение
function showMessage(elementId, text, type) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    element.textContent = text;
    element.className = `message message-${type}`;
    element.style.display = 'block';
    
    setTimeout(() => {
        element.style.display = 'none';
    }, 3000);
}

// Настройка обработчиков событий админ-панели
function setupAdminListeners() {
    // Вход в админ-панель
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        loginToAdmin();
    });
    
    // Переключение табов админ-панели
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            if (this.dataset.tab === 'login' || isAdmin) {
                switchAdminTab(this.dataset.tab);
            }
        });
    });
    
    // Добавление нового поста
    document.getElementById('addPostForm').addEventListener('submit', function(e) {
        e.preventDefault();
        addNewPost();
    });
    
    // Сохранение черновика
    document.getElementById('saveDraftBtn').addEventListener('click', saveAsDraft);
    
    // Быстрое добавление поста
    document.getElementById('quickAddPost').addEventListener('click', function() {
        switchAdminTab('posts');
        document.getElementById('addPostForm').scrollIntoView({ behavior: 'smooth' });
    });
    
    // Быстрая загрузка файла
    document.getElementById('quickUploadFile').addEventListener('click', function() {
        switchAdminTab('files');
        document.getElementById('fileDropZone').scrollIntoView({ behavior: 'smooth' });
    });
    
    // Просмотр сайта
    document.getElementById('quickViewSite').addEventListener('click', function() {
        closeAdminPanel();
        showHomePage();
    });
    
    // Загрузка файлов через drag & drop
    const fileDropZone = document.getElementById('fileDropZone');
    const fileInput = document.getElementById('fileInput');
    
    fileDropZone.addEventListener('click', function() {
        fileInput.click();
    });
    
    fileDropZone.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.style.borderColor = 'var(--primary)';
        this.style.background = 'rgba(14, 165, 233, 0.1)';
    });
    
    fileDropZone.addEventListener('dragleave', function() {
        this.style.borderColor = 'var(--border)';
        this.style.background = '';
    });
    
    fileDropZone.addEventListener('drop', function(e) {
        e.preventDefault();
        this.style.borderColor = 'var(--border)';
        this.style.background = '';
        
        fileInput.files = e.dataTransfer.files;
        uploadFiles();
    });
    
    fileInput.addEventListener('change', uploadFiles);
    
    // Установка сегодняшней даты по умолчанию
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('postDate').value = today;
}

// Инициализация админ-панели
document.addEventListener('DOMContentLoaded', setupAdminListeners);