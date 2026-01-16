// Система хранения данных
const AppData = {
    posts: [],
    files: [],
    comments: [],
    downloads: 0,
    currentAdmin: null
};

// Пароль администратора
const ADMIN_PASSWORD = "w1ndy";

// Инициализация данных
function initData() {
    const savedData = localStorage.getItem('neuroW1ndyData');
    if (savedData) {
        const data = JSON.parse(savedData);
        AppData.posts = data.posts || [];
        AppData.files = data.files || [];
        AppData.comments = data.comments || [];
        AppData.downloads = data.downloads || 0;
    } else {
        // Начальные данные
        AppData.posts = [
            {
                id: 1,
                category: "ПРОЕКТЫ",
                title: "Концепт Гугл Динозаврика от Нейросети",
                date: "2026-01-05",
                views: 249,
                status: "published",
                tags: ["Проекты"],
                description: "Всем привет с вами W1ndy! В этом видео я делал с помощью нейросетей концепт гугл динозаврика. А на этой странице вы можете самостоятельно скачать проект и протестировать!",
                content: "Всем привет с вами <strong>W1ndy</strong>! В <strong>этом видео</strong> я делал с помощью нейросетей концепт гугл динозаврика. А на этой странице вы можете самостоятельно скачать проект и протестировать!",
                neuralNetworks: ["Gemini", "Claude Opus 4.5"],
                fileId: 1,
                fileUrl: null,
                downloads: 245,
                updateDate: "2026-01-09",
                hasFile: true
            },
            {
                id: 2,
                category: "РУСИФИКАТОР",
                title: "Скачать русификатор для Hytale (Хайтейл) - перевод на базе нейросетей",
                date: "2026-01-16",
                views: 128,
                status: "published",
                tags: ["Полезное", "разное"],
                description: "Hytale - это одна из самых ожидаемых ролевых игр с элементами песочницы, которая перевернула представление о жанре. Однако, как это...",
                content: "Hytale - это одна из самых ожидаемых ролевых игр с элементами песочницы, которая перевернула представление о жанре.",
                neuralNetworks: ["GPT-4", "DeepL"],
                fileId: null,
                fileUrl: null,
                downloads: 0,
                updateDate: null,
                hasFile: false
            },
            {
                id: 3,
                category: "ПРОЕКТЫ",
                title: "Сайт с Кейсами КС 2 от Нейросети",
                date: "2026-01-14",
                views: 948,
                status: "published",
                tags: ["Проекты"],
                description: "Всем привет с вами W1ndy! В этом видео я делал с помощью нейросетей сайт с открытием кейсов кс 2. А...",
                content: "Всем привет с вами W1ndy! В этом видео я делал с помощью нейросетей сайт с открытием кейсов кс 2.",
                neuralNetworks: ["GPT-4", "DALL-E"],
                fileId: null,
                fileUrl: "https://example.com/cs2_cases.zip",
                downloads: 150,
                updateDate: null,
                hasFile: true
            }
        ];
        
        AppData.comments = [
            {
                id: 1,
                postId: 1,
                author: "RomaniYT",
                date: "05.01.2026 в 17:40",
                content: "Сделай своё приложение с играми либо ии"
            },
            {
                id: 2,
                postId: 1,
                author: "Даниил",
                date: "07.01.2026 в 22:01",
                content: "Очень классно, сделай марио брю."
            }
        ];
        
        AppData.files = [
            {
                id: 1,
                name: "google_dinosaur_concept.zip",
                size: "25.4 MB",
                type: "zip",
                uploadDate: "2026-01-09",
                downloads: 245,
                blobUrl: null
            }
        ];
        
        AppData.downloads = 395;
        
        saveData();
    }
    
    initializeFileBlobs();
}

// Инициализация Blob URL для файлов
function initializeFileBlobs() {
    AppData.files.forEach(file => {
        if (!file.blobUrl) {
            const content = `Это демо-файл "${file.name}".\n\nСодержимое сгенерировано для примера.\nРазмер: ${file.size}\n\nСкачано: ${file.downloads} раз`;
            const blob = new Blob([content], { type: 'application/zip' });
            file.blobUrl = URL.createObjectURL(blob);
            saveData();
        }
    });
}

// Сохранение данных
function saveData() {
    localStorage.setItem('neuroW1ndyData', JSON.stringify(AppData));
}

// Форматирование даты
function formatDate(dateString) {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
}