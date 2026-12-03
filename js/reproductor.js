// Catálogo completo sincronizado con tus carpetas multimedia/ e images/
const mediaLibrary = [
    {
        id: 1,
        title: "Given Up",
        artist: "Linkin Park",
        type: "audio",
        src: "multimedia/Given Up [Official Music Video] - Linkin Park - Linkin Park.mp3",
        cover: "images/linkin-park.jpg",
        altCover: "images/Linkin_Parkl.jpg"
    },
    {
        id: 2,
        title: "Toxicity",
        artist: "System Of A Down",
        type: "audio",
        src: "multimedia/System Of A Down - Toxicity (Official HD Video) - systemofadownVEVO.mp3",
        cover: "images/system-of-a-down.jpg"
    },
    {
        id: 3,
        title: "All That I Can Give",
        artist: "The Plot In You",
        type: "audio",
        src: "multimedia/The Plot In You - All That I Can Give (Lyric Video) - THEPLOTINYOU.mp3",
        cover: "images/the-plot-in-you.jpg"
    },
    {
        id: 4,
        title: "Face Me",
        artist: "The Plot In You",
        type: "audio",
        src: "multimedia/The Plot In You - Face Me (Official Music Video) - Fearless Records.mp3",
        cover: "images/the-plot-in-youu.jpg"
    },
    {
        id: 5,
        title: "If You Saw Me Now",
        artist: "Fading Tides",
        type: "audio",
        src: "multimedia/If you saw me now.mp3",
        cover: "images/fadingtides.jpg"
    },
    {
        id: 6,
        title: "Do Ya Feel My Love (Audio)",
        artist: "Stereophonics",
        type: "audio",
        src: "multimedia/Stereophonics - 'Do Ya Feel My Love' (Official Video) - StereophonicsVEVO.mp3",
        cover: "images/stereophonics.jpg"
    },
    {
        id: 7,
        title: "Do Ya Feel My Love (Official Video)",
        artist: "Stereophonics",
        type: "video",
        src: "multimedia/stereophonics-do-ya-feel-my-love-official-video-ytmp4.savetube.vip.mp4",
        cover: "images/stereophonicss.jpg"
    }
];

// Referencias DOM
const audioEl = document.getElementById('audioElement');
const videoEl = document.getElementById('videoElement');
const audioView = document.getElementById('audioView');
const videoView = document.getElementById('videoView');
const vinylDisc = document.getElementById('vinylDisc');
const coverArt = document.getElementById('coverArt');
const btnAltCover = document.getElementById('btnAltCover');
const ambientBg = document.getElementById('ambientBg');
const trackTitle = document.getElementById('trackTitle');
const trackArtist = document.getElementById('trackArtist');
const mediaTypeBadge = document.getElementById('mediaTypeBadge');
const sysStatus = document.getElementById('sysStatus');
const trackCounter = document.getElementById('trackCounter');

const btnPlay = document.getElementById('btnPlay');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const btnShuffle = document.getElementById('btnShuffle');
const btnRepeat = document.getElementById('btnRepeat');
const btnSpeed = document.getElementById('btnSpeed');
const progressBar = document.getElementById('progressBar');
const volumeBar = document.getElementById('volumeBar');
const currentTimeEl = document.getElementById('currentTime');
const durationTimeEl = document.getElementById('durationTime');
const trackListEl = document.getElementById('trackList');

// Estado del sistema
let currentIndex = 0;
let isPlaying = false;
let isShuffle = false;
let isRepeat = false;
let useAltCover = false;
let speeds = [1.0, 1.25, 1.5, 0.75];
let speedIndex = 0;
let currentFilter = 'all';

// Web Audio API para el espectrómetro
let audioCtx, analyser, sourceNode, dataArray;
let isAudioCtxInit = false;

function initAudioVisualizer() {
    if (isAudioCtxInit) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    sourceNode = audioCtx.createMediaElementSource(audioEl);
    sourceNode.connect(analyser);
    analyser.connect(audioCtx.destination);
    analyser.fftSize = 128;
    dataArray = new Uint8Array(analyser.frequencyBinCount);
    isAudioCtxInit = true;
    renderCanvas();
}

function renderCanvas() {
    requestAnimationFrame(renderCanvas);
    const canvas = document.getElementById('visualizer');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!isPlaying || mediaLibrary[currentIndex].type !== 'audio') return;

    analyser.getByteFrequencyData(dataArray);
    const barWidth = (canvas.width / dataArray.length) * 1.8;
    let x = 0;

    for (let i = 0; i < dataArray.length; i++) {
        const barHeight = (dataArray[i] / 255) * canvas.height;
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, '#00f2fe');
        gradient.addColorStop(1, '#4facfe');
        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 2, barHeight);
        x += barWidth;
    }
}

function getActiveMedia() {
    return mediaLibrary[currentIndex].type === 'video' ? videoEl : audioEl;
}

function getCurrentCover(track) {
    return (useAltCover && track.altCover) ? track.altCover : track.cover;
}

function applyCover(track) {
    const activeCover = getCurrentCover(track);
    coverArt.src = activeCover;
    ambientBg.style.backgroundImage = `url('${activeCover}')`;
}

function loadTrack(index) {
    audioEl.pause();
    videoEl.pause();
    audioEl.currentTime = 0;
    videoEl.currentTime = 0;

    currentIndex = index;
    useAltCover = false;
    const track = mediaLibrary[currentIndex];

    trackTitle.textContent = track.title;
    trackArtist.textContent = track.artist;
    applyCover(track);
    progressBar.value = 0;

    if (track.altCover) {
        btnAltCover.classList.remove('hidden');
    } else {
        btnAltCover.classList.add('hidden');
    }

    if (track.type === 'video') {
        audioView.classList.add('hidden');
        videoView.classList.remove('hidden');
        mediaTypeBadge.textContent = 'VIDEO ENGINE // MP4';
        videoEl.src = track.src;
        videoEl.volume = volumeBar.value;
        videoEl.playbackRate = speeds[speedIndex];
    } else {
        videoView.classList.add('hidden');
        audioView.classList.remove('hidden');
        mediaTypeBadge.textContent = 'AUDIO ENGINE // MP3';
        audioEl.src = track.src;
        audioEl.volume = volumeBar.value;
        audioEl.playbackRate = speeds[speedIndex];
    }

    renderPlaylist();
}

btnAltCover.addEventListener('click', () => {
    const track = mediaLibrary[currentIndex];
    if (!track.altCover) return;
    useAltCover = !useAltCover;
    applyCover(track);
    renderPlaylist();
});

function playMedia() {
    const media = getActiveMedia();
    if (mediaLibrary[currentIndex].type === 'audio') {
        initAudioVisualizer();
        if (audioCtx.state === 'suspended') audioCtx.resume();
    }
    media.play();
    isPlaying = true;
    btnPlay.textContent = '⏸';
    vinylDisc.classList.add('playing');
    sysStatus.textContent = 'PLAYING // ACTIVE';
}

function pauseMedia() {
    const media = getActiveMedia();
    media.pause();
    isPlaying = false;
    btnPlay.textContent = '▶';
    vinylDisc.classList.remove('playing');
    sysStatus.textContent = 'PAUSED // STANDBY';
}

btnPlay.addEventListener('click', () => {
    isPlaying ? pauseMedia() : playMedia();
});

btnNext.addEventListener('click', () => {
    if (isShuffle) {
        currentIndex = Math.floor(Math.random() * mediaLibrary.length);
    } else {
        currentIndex = (currentIndex + 1) % mediaLibrary.length;
    }
    loadTrack(currentIndex);
    playMedia();
});

btnPrev.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + mediaLibrary.length) % mediaLibrary.length;
    loadTrack(currentIndex);
    playMedia();
});

btnShuffle.addEventListener('click', () => {
    isShuffle = !isShuffle;
    btnShuffle.classList.toggle('active', isShuffle);
});

btnRepeat.addEventListener('click', () => {
    isRepeat = !isRepeat;
    btnRepeat.classList.toggle('active', isRepeat);
});

btnSpeed.addEventListener('click', () => {
    speedIndex = (speedIndex + 1) % speeds.length;
    const newSpeed = speeds[speedIndex];
    getActiveMedia().playbackRate = newSpeed;
    btnSpeed.textContent = `${newSpeed.toFixed(2).replace('.00', '.0')}x`;
});

volumeBar.addEventListener('input', (e) => {
    const val = e.target.value;
    audioEl.volume = val;
    videoEl.volume = val;
});

[audioEl, videoEl].forEach(media => {
    media.addEventListener('timeupdate', () => {
        if (!media.duration) return;
        const pct = (media.currentTime / media.duration) * 100;
        progressBar.value = pct;
        currentTimeEl.textContent = formatTime(media.currentTime);
        durationTimeEl.textContent = formatTime(media.duration);
    });

    media.addEventListener('ended', () => {
        if (isRepeat) {
            media.currentTime = 0;
            playMedia();
        } else {
            btnNext.click();
        }
    });
});

progressBar.addEventListener('input', (e) => {
    const media = getActiveMedia();
    if (!media.duration) return;
    media.currentTime = (e.target.value / 100) * media.duration;
});

function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
}

function renderPlaylist() {
    trackListEl.innerHTML = '';
    let visibleCount = 0;

    mediaLibrary.forEach((track, idx) => {
        if (currentFilter !== 'all' && track.type !== currentFilter) return;
        visibleCount++;

        const thumbSrc = (idx === currentIndex) ? getCurrentCover(track) : track.cover;
        const li = document.createElement('li');
        li.className = `track-item ${idx === currentIndex ? 'active' : ''}`;
        li.innerHTML = `
            <img src="${thumbSrc}" alt="thumb">
            <div class="item-info">
                <h4>${track.title}</h4>
                <span>${track.artist}</span>
            </div>
            <span class="item-tag">${track.type.toUpperCase()}</span>
        `;
        li.addEventListener('click', () => {
            loadTrack(idx);
            playMedia();
        });
        trackListEl.appendChild(li);
    });

    trackCounter.textContent = `${visibleCount} ${visibleCount === 1 ? 'pista' : 'pistas'}`;
}

document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        currentFilter = tab.dataset.filter;
        renderPlaylist();
    });
});

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        btnPlay.click();
    }
});

// Inicializar en la primera canción (Given Up - Linkin Park)
loadTrack(0);