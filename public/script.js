let playlist = [];
let currentIndex = 0;
let isPlaying = false;

const audioPlayer = document.getElementById('audio-player');
const playBtn = document.getElementById('play-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const trackTitle = document.getElementById('track-title');
const trackAuthor = document.getElementById('track-author');
const disc = document.getElementById('disc');
const playlistUl = document.getElementById('playlist-ul');
const addTrackForm = document.getElementById('add-track-form');
const progressBar = document.getElementById('progress-bar');
const volumeBar = document.getElementById('volume-bar');
const currentTimeEl = document.getElementById('current-time');
const durationEl = document.getElementById('duration');

const userBar = document.getElementById('user-bar');
const userNameEl = document.getElementById('user-name');
const logoutBtn = document.getElementById('logout-btn');
const authPanel = document.getElementById('auth-panel');
const trackPanel = document.getElementById('track-panel');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authName = document.getElementById('auth-name');
const authEmail = document.getElementById('auth-email');
const authPassword = document.getElementById('auth-password');
const authError = document.getElementById('auth-error');
const authSubmit = document.getElementById('auth-submit');
const authToggle = document.getElementById('auth-toggle');

let currentUser = null;
let registerMode = false;

// fetch para a API: o cookie de sessão (httpOnly) é enviado pelo navegador automaticamente.
// Retorna { ok, status, data }
async function api(path, options = {}) {
    const response = await fetch(path, {
        ...options,
        headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
    });
    const data = response.status === 204 ? null : await response.json().catch(() => null);
    return { ok: response.ok, status: response.status, data };
}

function errorMessage(result, fallback) {
    const details = result.data?.details;
    if (details) return Object.values(details).join(' ');
    return result.data?.error || fallback;
}

// ---------- Autenticação ----------

function canModify(track) {
    return !!currentUser && (currentUser.role === 'admin' || track.user_id === currentUser.id);
}

function renderAuthState() {
    const loggedIn = !!currentUser;
    userBar.hidden = !loggedIn;
    trackPanel.hidden = !loggedIn;
    authPanel.hidden = loggedIn;
    if (loggedIn) {
        userNameEl.textContent = `⛏ ${currentUser.name}${currentUser.role === 'admin' ? ' (admin)' : ''}`;
    }
    // Recria a lista para mostrar/ocultar os botões de excluir
    if (playlist.length > 0) initPlaylist();
}

function setAuthMode(register) {
    registerMode = register;
    authTitle.textContent = register ? 'CRIAR CONTA' : 'ENTRAR';
    authSubmit.textContent = register ? 'CRIAR CONTA' : 'ENTRAR';
    authToggle.textContent = register ? 'Já tem conta? Entrar' : 'Não tem conta? Criar conta';
    authName.hidden = !register;
    authName.required = register;
    authPassword.autocomplete = register ? 'new-password' : 'current-password';
    authError.hidden = true;
}

async function loadSession() {
    try {
        const result = await api('/api/auth/me');
        currentUser = result.ok ? result.data.user : null;
    } catch (error) {
        console.error('Erro ao verificar sessão:', error);
        currentUser = null;
    }
    renderAuthState();
}

authToggle.addEventListener('click', () => setAuthMode(!registerMode));

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    authError.hidden = true;

    const body = { email: authEmail.value, password: authPassword.value };
    if (registerMode) body.name = authName.value;

    try {
        const result = await api(registerMode ? '/api/auth/register' : '/api/auth/login', {
            method: 'POST',
            body: JSON.stringify(body),
        });

        if (!result.ok) {
            authError.textContent = errorMessage(result, 'Não foi possível entrar.');
            authError.hidden = false;
            return;
        }

        currentUser = result.data.user;
        authForm.reset();
        setAuthMode(false);
        renderAuthState();
    } catch (error) {
        console.error('Erro de autenticação:', error);
        authError.textContent = 'Erro de conexão com o servidor.';
        authError.hidden = false;
    }
});

logoutBtn.addEventListener('click', async () => {
    await api('/api/auth/logout', { method: 'POST' });
    currentUser = null;
    renderAuthState();
});

// Sessão expirou no servidor: volta para a tela de login
function handleUnauthorized() {
    currentUser = null;
    renderAuthState();
    alert('Sua sessão expirou. Entre novamente.');
}

// Buscar músicas da API do Node.js
async function fetchTracks() {
    try {
        const response = await fetch('/api/tracks');
        playlist = await response.json();
        
        if (playlist.length > 0) {
            initPlaylist();
            if (!audioPlayer.src) {
                loadTrack(0);
            }
        } else {
            playlistUl.innerHTML = '<li style="justify-content: center; color: #333;">Nenhum disco</li>';
            trackTitle.textContent = "Vazio";
            trackAuthor.textContent = "Insira um disco";
            audioPlayer.src = "";
        }
    } catch (error) {
        console.error("Erro ao carregar músicas da API:", error);
        trackTitle.textContent = "Erro na API";
    }
}

function initPlaylist() {
    playlistUl.innerHTML = '';
    playlist.forEach((track, index) => {
        const li = document.createElement('li');
        
        const titleSpan = document.createElement('span');
        titleSpan.textContent = `🎵 ${track.title}`;
        titleSpan.style.cursor = 'pointer';
        titleSpan.style.flexGrow = '1';
        titleSpan.addEventListener('click', () => {
            loadTrack(index);
            playTrack();
        });

        li.appendChild(titleSpan);

        // Só o dono do disco (ou admin) vê o botão de remover
        if (canModify(track)) {
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = '❌';
            deleteBtn.className = 'delete-btn';
            deleteBtn.title = 'Remover disco';
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation(); // Evita dar play ao clicar em deletar
                deleteTrack(track.id, index);
            });
            li.appendChild(deleteBtn);
        }
        playlistUl.appendChild(li);
    });
    updateActivePlaylistUI();
}

function loadTrack(index) {
    if (playlist.length === 0) return;
    currentIndex = index;
    audioPlayer.src = playlist[currentIndex].src;
    trackTitle.textContent = playlist[currentIndex].title;
    trackAuthor.textContent = playlist[currentIndex].author;
    updateActivePlaylistUI();
}

function playTrack() {
    if (!audioPlayer.src) return;
    audioPlayer.play().then(() => {
        isPlaying = true;
        playBtn.textContent = '⏸';
        disc.classList.add('spinning');
    }).catch(error => {
        console.log("Erro ao reproduzir áudio: ", error);
    });
}

function pauseTrack() {
    audioPlayer.pause();
    isPlaying = false;
    playBtn.textContent = '▶';
    disc.classList.remove('spinning');
}

function togglePlay() {
    if (isPlaying) {
        pauseTrack();
    } else {
        playTrack();
    }
}

function nextTrack() {
    if (playlist.length === 0) return;
    currentIndex = (currentIndex + 1) % playlist.length;
    loadTrack(currentIndex);
    playTrack();
}

function prevTrack() {
    if (playlist.length === 0) return;
    currentIndex = (currentIndex - 1 + playlist.length) % playlist.length;
    loadTrack(currentIndex);
    playTrack();
}

function updateActivePlaylistUI() {
    const items = playlistUl.querySelectorAll('li');
    items.forEach((li, index) => {
        if (index === currentIndex) {
            li.classList.add('active');
        } else {
            li.classList.remove('active');
        }
    });
}

// Deletar música do banco via API
async function deleteTrack(id, index) {
    if (!confirm("Tem certeza que deseja destruir este disco?")) return;

    try {
        const result = await api(`/api/tracks/${id}`, { method: 'DELETE' });

        if (result.ok) {
            // Se a música deletada for a que está tocando, para o áudio
            if (index === currentIndex) {
                pauseTrack();
                audioPlayer.src = '';
            }
            await fetchTracks();
        } else if (result.status === 401) {
            handleUnauthorized();
        } else {
            alert(errorMessage(result, "Erro ao deletar disco."));
        }
    } catch (error) {
        console.error("Erro ao deletar:", error);
    }
}

// Atualizar barra de progresso e tempos
audioPlayer.addEventListener('timeupdate', () => {
    if (audioPlayer.duration) {
        const progressPercent = (audioPlayer.currentTime / audioPlayer.duration) * 100;
        progressBar.value = progressPercent;
        
        currentTimeEl.textContent = formatTime(audioPlayer.currentTime);
        durationEl.textContent = formatTime(audioPlayer.duration);
    }
});

// Permitir avançar/retroceder clicando na barra de progresso
progressBar.addEventListener('input', () => {
    if (audioPlayer.duration) {
        const seekTime = (progressBar.value / 100) * audioPlayer.duration;
        audioPlayer.currentTime = seekTime;
    }
});

// Controle de Volume
volumeBar.addEventListener('input', () => {
    audioPlayer.volume = volumeBar.value;
});

// Formatar segundos para minutos:segundos (ex: 3:45)
function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
}

// Adicionar nova música via formulário
addTrackForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('new-title').value;
    const author = document.getElementById('new-author').value;
    const src = document.getElementById('new-src').value;

    try {
        const result = await api('/api/tracks', {
            method: 'POST',
            body: JSON.stringify({ title, author, src })
        });

        if (result.ok) {
            document.getElementById('new-title').value = '';
            document.getElementById('new-author').value = '';
            document.getElementById('new-src').value = '';
            await fetchTracks();
        } else if (result.status === 401) {
            handleUnauthorized();
        } else {
            alert(errorMessage(result, "Erro ao cadastrar música."));
        }
    } catch (error) {
        console.error("Erro na requisição POST:", error);
    }
});

// Event Listeners dos botões
playBtn.addEventListener('click', togglePlay);
nextBtn.addEventListener('click', nextTrack);
prevBtn.addEventListener('click', prevTrack);
audioPlayer.addEventListener('ended', nextTrack);

// Inicialização: descobre se há sessão ativa e depois carrega os discos
loadSession().finally(fetchTracks);