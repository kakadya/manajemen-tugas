// script.js (FINAL VERSION - Folder Terintegrasi dan Logika Klik Diperbaiki)

const FOLDERS = [
    "Agama", 
    "Bahasa Indonesia", 
    "Bahasa Inggris", 
    "Desain Web", 
    "Kepemimpinan dan Manajemen Organisasi", 
    "Komputer 1", 
    "Konsep Sistem Informasi", 
    "Pendidikan Pancasila", 
    "Pengantar Teknologi Informasi"
];

// --- INITIAL LOAD ---
document.addEventListener("DOMContentLoaded", function() {
    renderFoldersAndTasks();
    loadMode();
});


// --- FUNGSI MODE GELAP/TERANG (TETAP SAMA) ---

function loadMode() {
    const savedMode = localStorage.getItem("mode") || 'light';
    const body = document.body;
    const toggleButton = document.getElementById('modeToggle');
    
    body.className = savedMode + '-mode';
    toggleButton.textContent = savedMode === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode';
}

function toggleMode() {
    const body = document.body;
    const toggleButton = document.getElementById('modeToggle');
    
    if (body.classList.contains('light-mode')) {
        body.classList.replace('light-mode', 'dark-mode');
        localStorage.setItem('mode', 'dark');
        toggleButton.textContent = '☀️ Light Mode';
    } else {
        body.classList.replace('dark-mode', 'light-mode');
        localStorage.setItem('mode', 'light');
        toggleButton.textContent = '🌙 Dark Mode';
    }
}


// --- FUNGSI MANAJEMEN TUGAS ---

function addTask() {
    let taskInput = document.getElementById("taskInput");
    let folderInput = document.getElementById("folderInput");
    
    let taskText = taskInput.value.trim();
    let taskFolder = folderInput.value; 

    if (taskText === "") {
        alert("Tugas tidak boleh kosong!");
        return;
    }
    
    // Memastikan mata kuliah telah dipilih sebelum melanjutkan
    if (taskFolder === "") {
        alert("Silakan pilih salah satu Mata Kuliah.");
        return;
    }
    
    saveTaskToLocalStorage(taskText, taskFolder, false);
    
    taskInput.value = ""; // Reset input teks tugas
    
    // 🔥 PERBAIKAN: JANGAN MERESET folderInput.value = "". 
    // Biarkan nilai Matkul yang dipilih tetap ada agar pengguna bisa 
    // menambahkan tugas lain ke Matkul yang sama tanpa memilih ulang.
    
    renderFoldersAndTasks(); 
}

/**
 * Membuat satu elemen LI tugas
 */
function createTaskElement(taskText, taskFolder, completed) {
    let li = document.createElement("li");
    
    li.innerHTML = `
        <div class="task-content">
            <span class="task-text">${taskText}</span>
            <span class="folder-tag">${taskFolder}</span> 
        </div>
        <button class="delete-button">Hapus</button>
    `;
    
    li.className = completed ? "completed" : "";

    // 1. EVENT LISTENER UNTUK TOGGLE STATUS (Merah/Hijau)
    li.addEventListener("click", function(event) {
        if (!event.target.classList.contains('delete-button') && event.target.tagName !== 'BUTTON') {
            li.classList.toggle("completed");
            updateTaskInLocalStorage(taskText, taskFolder); 
            
            // PENTING: PANGGIL renderFoldersAndTasks() untuk memperbarui status folder
            renderFoldersAndTasks();
        }
    });

    // 2. EVENT LISTENER UNTUK HAPUS (Hanya Tombol)
    let deleteButton = li.querySelector('.delete-button');
    deleteButton.addEventListener("click", function(event) {
        event.stopPropagation(); 
        deleteTask(taskText, taskFolder); 
    });
    
    return li;
}

/**
 * Merender semua folder dan tugas di dalamnya.
 */
function renderFoldersAndTasks() {
    const tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    const indicatorsDiv = document.getElementById("folderIndicators");
    indicatorsDiv.innerHTML = ''; 
    
    // 1. Kelompokkan tugas dan hitung status
    const tasksByFolder = {};
    const pendingCountByFolder = {};
    
    tasks.forEach(task => {
        if (!tasksByFolder[task.folder]) {
            tasksByFolder[task.folder] = [];
            pendingCountByFolder[task.folder] = 0;
        }
        tasksByFolder[task.folder].push(task);
        if (!task.completed) {
            pendingCountByFolder[task.folder]++;
        }
    });

    // 2. Iterasi dan Buat Folder
    FOLDERS.forEach(folderName => {
        const folderTasks = tasksByFolder[folderName] || [];
        const pendingCount = pendingCountByFolder[folderName] || 0;
        const hasPendingTasks = pendingCount > 0;
        
        // Skip rendering folder jika tidak ada tugas di dalamnya
        if(folderTasks.length === 0) {
            return;
        }

        const wrapper = document.createElement('div');
        wrapper.classList.add('folder-wrapper');
        
        const folderHeader = document.createElement('div');
        folderHeader.classList.add('folder-header', 'folder-indicator'); 
        // Mengubah logika warna: active (hijau) jika SEMUA selesai/kosong, inactive (merah) jika ADA yang pending.
        folderHeader.classList.add(hasPendingTasks ? 'inactive' : 'active');
        
        // Baca status buka/tutup folder
        const isFolderOpen = localStorage.getItem(`folderState_${folderName}`) === 'open';

        if(!isFolderOpen) {
            folderHeader.classList.add('closed');
        }

        // Header Structure
        folderHeader.innerHTML = `
            <span class="folder-name">${folderName}</span>
            <span class="status-info"> 
                <span class="task-count">${pendingCount} Tugas</span>
                <span class="arrow">${isFolderOpen ? '▼' : '►'}</span>
            </span>
        `;
        
        const folderContent = document.createElement('ul');
        folderContent.classList.add('folder-content');

        // 3. Toggle logic (Buka/Tutup)
        folderHeader.addEventListener('click', () => {
            const isClosed = folderHeader.classList.toggle('closed');
            const arrowSpan = folderHeader.querySelector('.status-info .arrow');
            arrowSpan.textContent = isClosed ? '►' : '▼';
            
            // Simpan status folder ke localStorage
            localStorage.setItem(`folderState_${folderName}`, isClosed ? 'closed' : 'open');
        });


        // 4. Masukkan tugas ke content (jika ada)
        if (folderTasks.length > 0) {
            // Urutkan tetap berdasarkan status completion saat re-render
            folderTasks.sort((a, b) => a.completed - b.completed); 
            folderTasks.forEach(task => {
                const taskElement = createTaskElement(task.text, task.folder, task.completed);
                folderContent.appendChild(taskElement);
            });
        }
        
        // 5. Gabungkan elemen
        wrapper.appendChild(folderHeader);
        wrapper.appendChild(folderContent);
        indicatorsDiv.appendChild(wrapper);
    });
}


// --- FUNGSI LOCALSTORAGE ---

function saveTaskToLocalStorage(taskText, taskFolder, completed) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks.push({ text: taskText, folder: taskFolder, completed: completed });
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateTaskInLocalStorage(taskText, taskFolder) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    tasks = tasks.map(task => {
        // Hanya update tugas yang match teks DAN folder (untuk menghindari konflik nama tugas)
        if (task.text === taskText && task.folder === taskFolder) {
            task.completed = !task.completed; 
        }
        return task;
    });
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function deleteTask(taskText, taskFolder) {
    let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    // Filter out tugas yang match teks DAN folder
    tasks = tasks.filter(task => !(task.text === taskText && task.folder === taskFolder));
    localStorage.setItem("tasks", JSON.stringify(tasks));
    
    // PENTING: PANGGIL renderFoldersAndTasks() untuk memperbarui tampilan folder
    renderFoldersAndTasks(); 
}