let currentPage = 'home';

// Инициализация
function init() {
    initData();
    renderHomePage();
    setupEventListeners();
}

// Отрисовка главной страницы
function renderHomePage() {
    const postsContainer = document.getElementById('postsContainer');
    postsContainer.innerHTML = '';
    
    const sortedPosts = [...AppData.posts]
        .filter(post => post.status === 'published')
        .sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedPosts.forEach(post => {
        const postElement = document.createElement('div');
        postElement.className = 'post-card';
        postElement.dataset.id = post.id;
        
        const formattedDate = formatDate(post.date);
        const hasFile = post.fileId || post.fileUrl;
        
        let downloadUrl = '#';
        let fileName = 'Файл проекта';
        
        if (post.fileId) {
            const fileInfo = AppData.files.find(f => f.id === post.fileId);
            if (fileInfo) {
                downloadUrl = fileInfo.blobUrl;
                fileName = fileInfo.name;
            }
        } else if (post.fileUrl) {
            downloadUrl = post.fileUrl;
            fileName = post.fileUrl.split('/').pop() || 'Файл проекта';
        }
        
        postElement.innerHTML = `
            ${hasFile ? `
                <div class="file-badge">
                    <i class="fas fa-file-archive"></i>
                    Есть файл
                </div>
            ` : ''}
            
            <div class="post-header">
                <span class="post-category">${post.category}</span>
                <div class="post-title">${post.title}</div>
                <div class="post-meta">
                    <div class="meta-item">
                        <i class="far fa-calendar"></i>
                        <span>${formattedDate}</span>
                    </div>
                    <div class="meta-item">
                        <i class="far fa-eye"></i>
                        <span>${post.views} просмотров</span>
                    </div>
                    <div class="post-tag">${post.tags.join(', ')}</div>
                </div>
            </div>
            <div class="post-content">
                <p class="post-description">${post.description}</p>
                
                <div class="post-actions">
                    <a href="#" class="read-more" data-id="${post.id}">
                        Читать далее
                        <i class="fas fa-arrow-right"></i>
                    </a>
                    
                    ${hasFile ? `
                        <a href="${downloadUrl}" 
                           class="download-post-btn" 
                           download="${fileName}"
                           onclick="trackDownloadFromCard(${post.id}, event)">
                            <i class="fas fa-download"></i>
                            Скачать
                        </a>
                    ` : `
                        <span class="download-post-btn disabled">
                            <i class="fas fa-download"></i>
                            Нет файла
                        </span>
                    `}
                </div>
            </div>
        `;
        
        postsContainer.appendChild(postElement);
    });
}

// Отслеживание скачивания с карточки
function trackDownloadFromCard(postId, event) {
    event.preventDefault();
    
    const post = AppData.posts.find(p => p.id === parseInt(postId));
    if (!post) return;
    
    let downloadUrl = '#';
    let fileName = 'file.zip';
    
    if (post.fileId) {
        const file = AppData.files.find(f => f.id === post.fileId);
        if (file) {
            downloadUrl = file.blobUrl;
            fileName = file.name;
            file.downloads++;
        }
    } else if (post.fileUrl) {
        downloadUrl = post.fileUrl;
        fileName = post.fileUrl.split('/').pop() || 'file.zip';
    }
    
    post.downloads++;
    AppData.downloads++;
    saveData();
    
    setTimeout(() => {
        renderHomePage();
    }, 100);
    
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    alert(`Начинается скачивание файла "${fileName}"`);
}

// Отображение детальной страницы
function showDetailPage(postId) {
    const post = AppData.posts.find(p => p.id === parseInt(postId));
    if (!post) return;
    
    document.getElementById('pageHome').style.display = 'none';
    document.getElementById('pageDetail').style.display = 'block';
    currentPage = 'detail';
    
    const formattedDate = formatDate(post.date);
    const updateDate = post.updateDate ? formatDate(post.updateDate) : null;
    const hasFile = post.fileId || post.fileUrl;
    
    let downloadSection = '';
    if (hasFile) {
        let downloadUrl = '';
        let fileName = '';
        let fileSize = '';
        
        if (post.fileId) {
            const file = AppData.files.find(f => f.id === post.fileId);
            if (file) {
                downloadUrl = file.blobUrl;
                fileName = file.name;
                fileSize = file.size;
            }
        } else if (post.fileUrl) {
            downloadUrl = post.fileUrl;
            fileName = post.fileUrl.split('/').pop();
            fileSize = 'Внешний файл';
        }
        
        downloadSection = `
            <div style="background: linear-gradient(135deg, rgba(14, 165, 233, 0.1), rgba(139, 92, 246, 0.1)); border-radius: 16px; padding: 30px; margin: 30px 0; text-align: center;">
                <h3 style="font-size: 1.5rem; color: white; margin-bottom: 20px;">
                    <i class="fas fa-download"></i> Скачать проект
                </h3>
                <a href="${downloadUrl}" 
                   style="display: inline-flex; align-items: center; gap: 12px; background: linear-gradient(90deg, var(--success), #059669); color: white; text-decoration: none; padding: 15px 30px; border-radius: 10px; font-weight: 600; font-size: 1.1rem; margin-bottom: 15px;"
                   download="${fileName}"
                   onclick="trackDownloadFromDetail(${post.id})">
                    <i class="fas fa-download"></i>
                    Скачать файл проекта
                </a>
                <div style="color: var(--text-muted); margin-top: 10px;">
                    <div>Файл: ${fileName}</div>
                    <div>Размер: ${fileSize}</div>
                    <div>Скачиваний: ${post.downloads}</div>
                </div>
            </div>
        `;
    }
    
    document.getElementById('detailContent').innerHTML = `
        <button class="back-button" onclick="showHomePage()">
            <i class="fas fa-arrow-left"></i>
            Назад к статьям
        </button>
        
        <div style="background: var(--card-bg); border-radius: 16px; padding: 30px; margin-bottom: 30px; border: 1px solid var(--border);">
            <div style="margin-bottom: 25px;">
                <span style="display: inline-block; background: linear-gradient(90deg, var(--primary), var(--primary-dark)); color: white; padding: 6px 16px; border-radius: 20px; font-size: 0.85rem; font-weight: 600; margin-bottom: 15px;">
                    ${post.category}
                </span>
                <h1 style="font-size: 2rem; font-weight: 800; color: white; margin-bottom: 20px; line-height: 1.3;">
                    ${post.title}
                </h1>
                <div style="display: flex; align-items: center; gap: 20px; color: var(--text-muted); font-size: 1rem; flex-wrap: wrap; margin-bottom: 15px;">
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <i class="far fa-calendar" style="color: var(--accent);"></i>
                        <span>${formattedDate}</span>
                    </div>
                    <div style="display: flex; align-items: center; gap: 8px;">
                        <i class="far fa-eye" style="color: var(--accent);"></i>
                        <span>${post.views} просмотров</span>
                    </div>
                    ${updateDate ? `
                        <div style="color: var(--success); font-weight: 600; display: flex; align-items: center; gap: 8px;">
                            <i class="fas fa-sync-alt"></i>
                            <span>Upd: ${updateDate}</span>
                        </div>
                    ` : ''}
                </div>
                
                ${post.neuralNetworks && post.neuralNetworks.length > 0 ? `
                    <div style="background: rgba(14, 165, 233, 0.1); border-radius: 12px; padding: 15px; margin: 20px 0; border: 1px solid rgba(14, 165, 233, 0.2);">
                        <div style="font-size: 1.1rem; color: var(--primary); margin-bottom: 10px; font-weight: 600;">
                            Использованные нейросети:
                        </div>
                        <div style="display: flex; gap: 15px; flex-wrap: wrap;">
                            ${post.neuralNetworks.map(network => `
                                <div style="display: flex; align-items: center; gap: 8px; color: var(--text); font-weight: 500;">
                                    <i class="fas fa-brain" style="color: var(--accent);"></i>
                                    <span>${network}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
            </div>
            
            <div style="color: var(--text); font-size: 1.1rem; line-height: 1.7; margin-bottom: 30px;">
                <div style="margin-bottom: 25px;">
                    ${post.content}
                </div>
                
                <div style="background: rgba(30, 41, 59, 0.5); border-radius: 12px; padding: 25px; margin: 25px 0; border-left: 4px solid var(--secondary);">
                    <h3 style="color: white; margin-bottom: 15px; font-size: 1.3rem;">Как запустить проект</h3>
                    <ol style="padding-left: 20px; font-size: 1.05rem;">
                        <li style="margin-bottom: 10px; color: var(--text);"><strong style="color: var(--accent);">Скачайте и разархивируйте</strong> файл проекта</li>
                        <li style="margin-bottom: 10px; color: var(--text);"><strong style="color: var(--accent);">Откройте файл</strong> в любом браузере</li>
                        <li style="color: var(--text);"><strong style="color: var(--accent);">Изучите код</strong> в редакторе кода</li>
                    </ol>
                </div>
                
                ${downloadSection}
                
                <div style="background: rgba(239, 68, 68, 0.1); border-radius: 12px; padding: 20px; margin: 25px 0; border-left: 4px solid var(--error);">
                    <h4 style="color: var(--error); margin-bottom: 10px; font-size: 1.2rem;">Важная информация:</h4>
                    <p style="margin-bottom: 8px; color: var(--text);"><strong style="color: var(--accent);">Дисклеймер:</strong> Проект создан ИИ в образовательных целях</p>
                    <p style="margin-bottom: 8px; color: var(--text);"><strong style="color: var(--accent);">Безопасность:</strong> Код открыт для изучения</p>
                    <p style="color: var(--text);"><strong style="color: var(--accent);">Авторские права:</strong> Все торговые марки принадлежат правообладателям</p>
                </div>
            </div>
        </div>
        
        <!-- Комментарии -->
        <div style="background: var(--card-bg); border-radius: 16px; padding: 25px; margin-bottom: 30px; border: 1px solid var(--border);">
            <h3 style="font-size: 1.4rem; color: white; margin-bottom: 20px; display: flex; align-items: center; gap: 10px;">
                <i class="fas fa-comments"></i>
                Комментарии
            </h3>
            
            ${AppData.comments.filter(c => c.postId === post.id).map(comment => `
                <div style="background: rgba(30, 41, 59, 0.5); border-radius: 12px; padding: 15px; margin-bottom: 15px; border-left: 3px solid var(--primary);">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <div style="font-weight: 700; color: white;">${comment.author}</div>
                        <div style="color: var(--text-muted); font-size: 0.9rem;">${comment.date}</div>
                    </div>
                    <div style="color: var(--text); line-height: 1.5;">${comment.content}</div>
                </div>
            `).join('')}
            
            ${AppData.comments.filter(c => c.postId === post.id).length === 0 ? `
                <p style="color: var(--text-muted); text-align: center; padding: 20px;">Пока нет комментариев. Будьте первым!</p>
            ` : ''}
            
            <div style="background: rgba(30, 41, 59, 0.7); border-radius: 12px; padding: 20px; margin-top: 20px;">
                <h4 style="font-size: 1.1rem; color: white; margin-bottom: 15px;">Оставить комментарий</h4>
                <form onsubmit="addComment(${post.id}); return false;">
                    <textarea placeholder="Ваш комментарий..." style="width: 100%; padding: 12px; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); border-radius: 8px; color: var(--text); margin-bottom: 10px; min-height: 100px;" required></textarea>
                    <input type="text" placeholder="Ваше имя" style="width: 100%; padding: 12px; background: rgba(255, 255, 255, 0.05); border: 1px solid var(--border); border-radius: 8px; color: var(--text); margin-bottom: 15px;" required>
                    <button type="submit" style="background: linear-gradient(90deg, var(--primary), var(--primary-dark)); color: white; border: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; cursor: pointer; width: 100%;">
                        <i class="fas fa-paper-plane"></i> Отправить комментарий
                    </button>
                </form>
            </div>
        </div>
    `;
    
    window.scrollTo(0, 0);
}

// Отслеживание скачивания с детальной страницы
function trackDownloadFromDetail(postId) {
    const post = AppData.posts.find(p => p.id === parseInt(postId));
    if (!post) return;
    
    post.downloads++;
    AppData.downloads++;
    
    if (post.fileId) {
        const file = AppData.files.find(f => f.id === post.fileId);
        if (file) {
            file.downloads++;
        }
    }
    
    saveData();
    
    setTimeout(() => {
        renderHomePage();
    }, 100);
}

// Добавление комментария
function addComment(postId) {
    const form = event.target.closest('form');
    const text = form.querySelector('textarea').value.trim();
    const name = form.querySelector('input[type="text"]').value.trim();
    
    if (!name || !text) {
        alert('Заполните все поля');
        return;
    }
    
    const newComment = {
        id: AppData.comments.length + 1,
        postId: parseInt(postId),
        author: name,
        date: new Date().toLocaleDateString('ru-RU') + ' в ' + 
             new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        content: text
    };
    
    AppData.comments.push(newComment);
    saveData();
    
    showDetailPage(postId);
    alert('Комментарий успешно добавлен!');
}

// Переключение на главную страницу
function showHomePage() {
    document.getElementById('pageDetail').style.display = 'none';
    document.getElementById('pageHome').style.display = 'block';
    currentPage = 'home';
    window.scrollTo(0, 0);
}

// Настройка обработчиков событий
function setupEventListeners() {
    document.addEventListener('click', function(e) {
        const readMoreBtn = e.target.closest('.read-more');
        if (readMoreBtn) {
            e.preventDefault();
            const postId = readMoreBtn.dataset.id;
            showDetailPage(postId);
        }
    });
    
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('back-button') || e.target.closest('.back-button')) {
            e.preventDefault();
            showHomePage();
        }
    });
    
    document.getElementById('openAdminBtn').addEventListener('click', openAdminPanel);
    document.getElementById('closeAdminBtn').addEventListener('click', closeAdminPanel);
    
    document.getElementById('adminOverlay').addEventListener('click', function(e) {
        if (e.target === this) {
            closeAdminPanel();
        }
    });
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeAdminPanel();
        }
    });
    
    document.querySelectorAll('.footer-btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const platform = this.classList.contains('youtube-btn') ? 'YouTube' : 'Telegram';
            alert(`🎬 Переход на канал Нейро W1ndy в ${platform}`);
        });
    });
}

// Открытие админ-панели
function openAdminPanel() {
    document.getElementById('adminOverlay').style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

// Закрытие админ-панели
function closeAdminPanel() {
    document.getElementById('adminOverlay').style.display = 'none';
    document.body.style.overflow = 'auto';
}

document.addEventListener('DOMContentLoaded', init);