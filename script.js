// State management
const state = {
    images: [],
    isPlaying: false,
    currentFrame: 0,
    animationId: null,
    talkingHeadImage: null,
    isSpeaking: false,
    speechUtterance: null,
    talkingAnimationId: null,
    mouthPosition: 0,
    blinkState: 0,
    eyesOpen: true,
    audioFile: null,
    audioElement: null,
    isAudioPlaying: false,
    videoAudioContext: null
};

// Get DOM elements
const uploadArea = document.getElementById('uploadArea');
const imageInput = document.getElementById('imageInput');
const imagesList = document.getElementById('imagesList');
const imagesListSection = document.getElementById('imagesListSection');
const settingsSection = document.getElementById('settingsSection');
const previewSection = document.getElementById('previewSection');
const previewCanvas = document.getElementById('previewCanvas');
const actionButtons = document.getElementById('actionButtons');
const progressSection = document.getElementById('progressSection');
const downloadSection = document.getElementById('downloadSection');
const resultVideo = document.getElementById('resultVideo');

// Talking section elements
const talkingSection = document.getElementById('talkingSection');
const talkingCanvas = document.getElementById('talkingCanvas');
const speechText = document.getElementById('speechText');
const voiceSelect = document.getElementById('voiceSelect');
const speechRate = document.getElementById('speechRate');
const speechPitch = document.getElementById('speechPitch');
const previewSpeechBtn = document.getElementById('previewSpeechBtn');
const stopSpeechBtn = document.getElementById('stopSpeechBtn');
const removeTalkingBtn = document.getElementById('removeTalkingBtn');
const charCount = document.getElementById('charCount');
const rateValue = document.getElementById('rateValue');
const pitchValue = document.getElementById('pitchValue');
const audioIndicator = document.getElementById('audioIndicator');

// Audio section elements
const audioSection = document.getElementById('audioSection');
const audioUploadArea = document.getElementById('audioUploadArea');
const audioInput = document.getElementById('audioInput');
const audioPlayer = document.getElementById('audioPlayer');
const audioFileName = document.getElementById('audioFileName');
const audioDuration = document.getElementById('audioDuration');
const playAudioBtn = document.getElementById('playAudioBtn');
const pauseAudioBtn = document.getElementById('pauseAudioBtn');
const audioVolume = document.getElementById('audioVolume');
const volumeValue = document.getElementById('volumeValue');
const removeAudioBtn = document.getElementById('removeAudioBtn');
const musicQuery = document.getElementById('musicQuery');
const searchMusicBtn = document.getElementById('searchMusicBtn');
const musicResults = document.getElementById('musicResults');

// Settings
const durationSlider = document.getElementById('duration');
const durationValue = document.getElementById('durationValue');
const effectSelect = document.getElementById('effect');
const fpsSelect = document.getElementById('fps');
const resolutionSelect = document.getElementById('resolution');
const createBtn = document.getElementById('createBtn');
const clearBtn = document.getElementById('clearBtn');
const playBtn = document.getElementById('playBtn');
const stopBtn = document.getElementById('stopBtn');
const createAnotherBtn = document.getElementById('createAnotherBtn');
const downloadBtn = document.getElementById('downloadBtn');
const warningBanner = document.getElementById('warningBanner');

// Event Listeners - Upload
uploadArea.addEventListener('click', () => imageInput.click());
imageInput.addEventListener('change', handleFileSelect);

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    addImages(files);
});

// Settings Events
durationSlider.addEventListener('input', (e) => {
    durationValue.textContent = parseFloat(e.target.value).toFixed(1);
});

clearBtn.addEventListener('click', resetApp);
createBtn.addEventListener('click', createVideo);
playBtn.addEventListener('click', startPreview);
stopBtn.addEventListener('click', stopPreview);
createAnotherBtn.addEventListener('click', resetApp);

// Talking controls
speechText.addEventListener('input', (e) => {
    charCount.textContent = e.target.value.length;
});

speechRate.addEventListener('input', (e) => {
    rateValue.textContent = parseFloat(e.target.value).toFixed(1) + 'x';
});

speechPitch.addEventListener('input', (e) => {
    pitchValue.textContent = parseFloat(e.target.value).toFixed(1) + 'x';
});

previewSpeechBtn.addEventListener('click', previewSpeech);
stopSpeechBtn.addEventListener('click', stopSpeech);
removeTalkingBtn.addEventListener('click', removeTalking);

// Audio controls
audioUploadArea.addEventListener('click', () => audioInput.click());
audioInput.addEventListener('change', handleAudioSelect);

audioUploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    audioUploadArea.classList.add('drag-over');
});

audioUploadArea.addEventListener('dragleave', () => {
    audioUploadArea.classList.remove('drag-over');
});

audioUploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    audioUploadArea.classList.remove('drag-over');
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('audio/'));
    if (files.length > 0) {
        addAudio(files[0]);
    }
});

playAudioBtn.addEventListener('click', playAudio);
pauseAudioBtn.addEventListener('click', pauseAudio);
audioVolume.addEventListener('input', (e) => {
    volumeValue.textContent = Math.round(e.target.value * 100) + '%';
    if (state.audioElement) {
        state.audioElement.volume = e.target.value;
    }
});
removeAudioBtn.addEventListener('click', removeAudio);
searchMusicBtn.addEventListener('click', searchInternetArchive);
musicQuery.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') searchInternetArchive();
});

resolutionSelect.addEventListener('change', () => {
    if (state.images.length > 0) {
        updateUI();
        redrawPreview();
    }
});

effectSelect.addEventListener('change', redrawPreview);
fpsSelect.addEventListener('change', redrawPreview);

// Initialize voices
setTimeout(initializeVoices, 100);
checkHttpProtocol();

// File Handling
function checkHttpProtocol() {
    if (location.protocol === 'file:') {
        warningBanner.style.display = 'block';
    } else {
        warningBanner.style.display = 'none';
    }
}

function handleFileSelect(e) {
    const files = Array.from(e.target.files).filter(f => f.type.startsWith('image/'));
    addImages(files);
    e.target.value = '';
}

function addImages(files) {
    files.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                state.images.push({
                    src: e.target.result,
                    img: img,
                    duration: parseFloat(durationSlider.value),
                    talking: null
                });
                renderImagesList();
                updateUI();
            };
            img.onerror = () => {
                console.error('Failed to load image:', file.name);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

function renderImagesList() {
    imagesList.innerHTML = '';
    state.images.forEach((image, index) => {
        const item = document.createElement('div');
        item.className = 'image-item';
        item.style.cursor = 'pointer';
        const isTalking = image.talking;
        item.innerHTML = `
            <div class="image-item-number">${index + 1}</div>
            <img src="${image.src}" alt="Image ${index + 1}">
            ${isTalking ? '<div style="position: absolute; top: 5px; right: 5px; background: #10b981; color: white; padding: 4px 8px; border-radius: 4px; font-size: 0.75em; font-weight: bold;">🎤</div>' : ''}
            <div class="image-item-overlay">
                <button onclick="moveImage(${index}, -1)" ${index === 0 ? 'disabled' : ''}>↑</button>
                <button onclick="moveImage(${index}, 1)" ${index === state.images.length - 1 ? 'disabled' : ''}>↓</button>
                <button onclick="removeImage(${index})">✕</button>
            </div>
        `;
        item.addEventListener('click', (event) => {
            if (event.target.closest('.image-item-overlay')) return;
            selectImageForTalking(index);
        });
        imagesList.appendChild(item);
    });
}

function moveImage(index, direction) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= state.images.length) return;
    
    const temp = state.images[index];
    state.images[index] = state.images[newIndex];
    state.images[newIndex] = temp;
    renderImagesList();
}

function removeImage(index) {
    const removedImage = state.images[index];
    state.images.splice(index, 1);

    if (state.talkingHeadImage === removedImage) {
        state.talkingHeadImage = null;
        talkingSection.style.display = 'none';
    }

    stopSpeech();
    renderImagesList();
    updateUI();
}

function updateUI() {
    if (state.images.length === 0) {
        imagesListSection.style.display = 'none';
        settingsSection.style.display = 'none';
        previewSection.style.display = 'none';
        actionButtons.style.display = 'none';
        audioSection.style.display = 'none';
        return;
    }

    imagesListSection.style.display = 'block';
    settingsSection.style.display = 'block';
    previewSection.style.display = 'block';
    actionButtons.style.display = 'flex';
    audioSection.style.display = 'block';
    createBtn.disabled = false;

    // Setup canvas
    const width = parseInt(resolutionSelect.value);
    const height = Math.round(width * 9 / 16);
    previewCanvas.width = width;
    previewCanvas.height = height;
}

// Audio functions
function handleAudioSelect(e) {
    const file = e.target.files[0];
    if (file) {
        addAudio(file);
    }
    e.target.value = '';
}

function addAudio(file) {
    if (!file.type.startsWith('audio/')) {
        alert('Please select an audio file (MP3, WAV, OGG)');
        return;
    }

    state.audioFile = file;
    const audioURL = URL.createObjectURL(file);
    state.audioElement = new Audio(audioURL);
    state.audioElement.volume = audioVolume.value;

    audioFileName.textContent = file.name;
    audioUploadArea.style.display = 'none';
    audioPlayer.style.display = 'block';
    audioSection.style.display = 'block';

    state.audioElement.addEventListener('loadedmetadata', () => {
        if (!Number.isFinite(state.audioElement.duration)) {
            audioDuration.textContent = '--:--';
            return;
        }
        const minutes = Math.floor(state.audioElement.duration / 60);
        const seconds = Math.floor(state.audioElement.duration % 60);
        audioDuration.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    });

    state.audioElement.addEventListener('ended', () => {
        state.isAudioPlaying = false;
        playAudioBtn.disabled = false;
        pauseAudioBtn.disabled = true;
    });

    state.audioElement.addEventListener('error', () => {
        console.error('Audio playback error:', state.audioElement?.error);
        alert('This audio file could not be played. Try another result or upload the file directly.');
    });
}

function playAudio() {
    if (!state.audioElement) return;
    state.isAudioPlaying = true;
    playAudioBtn.disabled = true;
    pauseAudioBtn.disabled = false;
    state.audioElement.play().catch((error) => {
        console.error('Audio playback failed:', error);
        state.isAudioPlaying = false;
        playAudioBtn.disabled = false;
        pauseAudioBtn.disabled = true;
    });
}

function pauseAudio() {
    if (state.audioElement) {
        state.audioElement.pause();
        state.isAudioPlaying = false;
        playAudioBtn.disabled = false;
        pauseAudioBtn.disabled = true;
    }
}

function removeAudio() {
    if (state.audioElement) {
        state.audioElement.pause();
        URL.revokeObjectURL(state.audioElement.src);
        state.audioElement = null;
    }
    state.audioFile = null;
    state.isAudioPlaying = false;
    audioFileName.textContent = 'No audio selected';
    audioDuration.textContent = '--:--';
    audioUploadArea.style.display = 'block';
    audioPlayer.style.display = 'none';
    playAudioBtn.disabled = false;
    pauseAudioBtn.disabled = true;
}

function getFileNameFromUrl(url) {
    try {
        const parsed = new URL(url);
        const name = decodeURIComponent(parsed.pathname.split('/').pop() || '');
        return name || 'remote-audio';
    } catch (error) {
        return 'remote-audio';
    }
}

function guessAudioType(fileName) {
    const ext = fileName.split('.').pop()?.toLowerCase();
    const types = {
        mp3: 'audio/mpeg',
        wav: 'audio/wav',
        ogg: 'audio/ogg',
        oga: 'audio/ogg',
        opus: 'audio/ogg',
        weba: 'audio/webm',
        m4a: 'audio/mp4',
        m4b: 'audio/mp4',
        aac: 'audio/aac',
        flac: 'audio/flac'
    };
    return types[ext] || 'audio/mpeg';
}

async function fetchBlob(url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }
    return response.blob();
}

async function fetchAudioBlob(url) {
    const isHtml = (blob) => blob.type.startsWith('text/html');
    let directError = null;

    try {
        const blob = await fetchBlob(url);
        if (!isHtml(blob)) return blob;
        directError = new Error('Audio URL returned HTML instead of audio');
    } catch (error) {
        directError = error;
    }

    const proxies = [
        (target) => `https://api.allorigins.win/raw?url=${encodeURIComponent(target)}`,
        (target) => `https://corsproxy.io/?url=${encodeURIComponent(target)}`
    ];

    let lastError = directError;
    for (const wrap of proxies) {
        try {
            const blob = await fetchBlob(wrap(url));
            if (!isHtml(blob)) return blob;
            lastError = new Error('Proxy returned HTML instead of audio');
        } catch (proxyError) {
            lastError = proxyError;
        }
    }
    throw lastError;
}

async function loadAudioFromUrl(url, fileName = null) {
    if (!url) {
        alert('Audio URL is required');
        return;
    }

    try {
        const blob = await fetchAudioBlob(url);
        if (blob.size === 0) {
            throw new Error('Audio URL returned an empty file');
        }
        if (blob.type.startsWith('text/html')) {
            throw new Error('Audio URL returned HTML instead of audio');
        }
        const resolvedFileName = fileName || getFileNameFromUrl(url);
        const looksLikeAudio = blob.type.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac)(\?|$)/i.test(url) || fileName;
        if (!looksLikeAudio) {
            throw new Error('URL does not appear to be audio');
        }
        const type = blob.type.startsWith('audio/') ? blob.type : guessAudioType(resolvedFileName);
        addAudio(new File([blob], resolvedFileName, { type }));
    } catch (error) {
        console.error('Failed to load audio URL:', error);
        alert('Could not load that audio. The site may block cross-origin access (CORS) or hotlinking. Download the file and upload it, or use a same-origin/proxy URL.');
    }
}

function getInternetArchiveAudioFile(files) {
    const audioExtensions = ['.mp3', '.ogg', '.oga', '.m4a', '.wav', '.flac'];
    const candidates = (files || [])
        .map((file) => {
            const name = (file.name || '').toLowerCase();
            const size = Number(file.size) || 0;
            const format = (file.format || '').toLowerCase();
            let score = 0;

            if (name.endsWith('.mp3')) score += 100;
            else if (/\.(ogg|oga)$/.test(name)) score += 90;
            else if (name.endsWith('.m4a')) score += 70;
            else if (name.endsWith('.wav')) score += 30;
            else if (name.endsWith('.flac')) score += 20;
            else return null;

            if (name.includes('thumb') || name.includes('spectrogram') || name.includes('meta.xml') || name.includes('files.xml')) {
                return null;
            }
            if (name.includes('_bw')) score -= 30;
            if (name.includes('_vbr')) score += 5;
            if (size > 0 && size < 20 * 1024 * 1024) score += 10;
            if (size > 100 * 1024 * 1024) score -= 50;
            if (format.includes('mp3')) score += 10;
            else if (format.includes('ogg') || format.includes('vorbis')) score += 8;
            else if (format.includes('wav')) score -= 10;
            else if (format.includes('flac')) score -= 10;

            return { file, score };
        })
        .filter(Boolean)
        .sort((a, b) => b.score - a.score);

    return candidates[0]?.file || null;
}

async function searchInternetArchive() {
    const query = musicQuery.value.trim();
    if (!query) {
        alert('Enter a genre, mood, artist, or keyword to search');
        return;
    }

    searchMusicBtn.disabled = true;
    musicResults.innerHTML = '';
    const loading = document.createElement('div');
    loading.className = 'music-result-meta';
    loading.textContent = 'Searching Internet Archive...';
    musicResults.appendChild(loading);

    try {
        const params = new URLSearchParams();
        params.append('q', `mediatype:audio AND (${query})`);
        params.append('fl[]', 'identifier');
        params.append('fl[]', 'title');
        params.append('fl[]', 'creator');
        params.append('fl[]', 'licenseurl');
        params.append('rows', '8');
        params.append('page', '1');
        params.append('output', 'json');

        const response = await fetch(`https://archive.org/advancedsearch.php?${params}`);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        renderInternetArchiveResults(data.response?.docs || []);
    } catch (error) {
        console.error('Internet Archive search failed:', error);
        musicResults.innerHTML = '';
        const message = document.createElement('div');
        message.className = 'music-result-meta';
        message.textContent = `Search failed: ${error.message}. archive.org may be blocking browser CORS.`;
        musicResults.appendChild(message);
    } finally {
        searchMusicBtn.disabled = false;
    }
}

function renderInternetArchiveResults(docs) {
    musicResults.innerHTML = '';

    if (docs.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'music-result-meta';
        empty.textContent = 'No audio found. Try a different keyword or add "music" / "field recording".';
        musicResults.appendChild(empty);
        return;
    }

    docs.forEach((item) => {
        const result = document.createElement('div');
        result.className = 'music-result-item';

        const info = document.createElement('div');
        const title = document.createElement('div');
        title.className = 'music-result-title';
        title.textContent = item.title || item.identifier || 'Untitled';

        const creator = Array.isArray(item.creator) ? item.creator.join(', ') : item.creator;
        const meta = document.createElement('div');
        meta.className = 'music-result-meta';
        meta.textContent = `${creator || item.identifier}${item.licenseurl ? ' • Licensed' : ''}`;

        const action = document.createElement('div');
        action.className = 'music-result-meta';
        action.textContent = 'Use';

        info.appendChild(title);
        info.appendChild(meta);
        result.appendChild(info);
        result.appendChild(action);
        result.addEventListener('click', () => loadInternetArchiveItem(item));
        musicResults.appendChild(result);
    });
}

async function loadInternetArchiveItem(item) {
    const identifier = item.identifier;
    if (!identifier) return;

    try {
        const response = await fetch(`https://archive.org/metadata/${encodeURIComponent(identifier)}`);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const metadata = await response.json();
        const audioFile = getInternetArchiveAudioFile(metadata.files);
        if (!audioFile) {
            throw new Error('No playable audio file found for this item');
        }

        const fileName = audioFile.name;
        const url = `https://archive.org/download/${encodeURIComponent(identifier)}/${encodeURIComponent(fileName)}`;
        const title = item.title || identifier;
        await loadAudioFromUrl(url, `${title} - ${fileName}`);
    } catch (error) {
        console.error('Internet Archive load failed:', error);
        alert(`Could not load Internet Archive audio: ${error.message}`);
    }
}

// Preview
function startPreview() {
    if (state.isPlaying) return;
    if (state.images.length === 0) return;

    state.isPlaying = true;
    state.currentFrame = 0;
    playBtn.disabled = true;
    stopBtn.disabled = false;

    // Start audio if available
    if (state.audioElement) {
        state.audioElement.currentTime = 0;
        state.audioElement.play().catch((error) => console.error('Preview audio failed:', error));
    }

    animatePreview();
}

function stopPreview() {
    state.isPlaying = false;
    if (state.animationId) {
        cancelAnimationFrame(state.animationId);
    }
    playBtn.disabled = false;
    stopBtn.disabled = true;
    state.currentFrame = 0;
    if (state.images.length > 0) {
        drawPreview(0);
    }

    // Stop audio if playing
    if (state.audioElement) {
        state.audioElement.pause();
        state.audioElement.currentTime = 0;
    }
}

function redrawPreview() {
    if (state.images.length > 0) {
        drawPreview(0);
    }
}

function animatePreview() {
    if (!state.isPlaying || state.images.length === 0) return;

    const totalDuration = state.images.length * parseFloat(durationSlider.value);
    const startTime = performance.now();

    const tick = () => {
        if (!state.isPlaying) return;

        const elapsed = (performance.now() - startTime) / 1000;
        const progress = Math.min(elapsed / totalDuration, 1);
        drawPreview(progress);

        if (progress < 1) {
            state.animationId = requestAnimationFrame(tick);
        } else {
            state.isPlaying = false;
            playBtn.disabled = false;
            stopBtn.disabled = true;
            state.currentFrame = 0;
            if (state.audioElement) {
                state.audioElement.pause();
            }
        }
    };

    tick();
}

function drawPreview(progress) {
    const ctx = previewCanvas.getContext('2d');
    const totalDuration = state.images.length * parseFloat(durationSlider.value);
    const elapsedTime = progress * totalDuration;

    let currentTime = 0;
    let imageIndex = 0;

    for (let i = 0; i < state.images.length; i++) {
        if (elapsedTime < currentTime + parseFloat(durationSlider.value)) {
            imageIndex = i;
            break;
        }
        currentTime += parseFloat(durationSlider.value);
    }

    const imageProgress = (elapsedTime - currentTime) / parseFloat(durationSlider.value);
    const image = state.images[imageIndex];

    drawImageWithEffect(ctx, image.img, imageProgress);
}

function drawImageWithEffect(ctx, img, progress) {
    const canvas = previewCanvas;
    const width = canvas.width;
    const height = canvas.height;
    const effect = effectSelect.value;

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);

    ctx.save();

    // Apply effect
    switch (effect) {
        case 'zoomIn':
            const zoomScale = 1 + progress * 0.3;
            ctx.translate(width / 2, height / 2);
            ctx.scale(zoomScale, zoomScale);
            ctx.translate(-width / 2, -height / 2);
            break;

        case 'zoomOut':
            const zoomOutScale = 1 + (1 - progress) * 0.3;
            ctx.translate(width / 2, height / 2);
            ctx.scale(zoomOutScale, zoomOutScale);
            ctx.translate(-width / 2, -height / 2);
            break;

        case 'panLeft':
            ctx.translate(-progress * width * 0.2, 0);
            break;

        case 'panRight':
            ctx.translate(progress * width * 0.2, 0);
            break;

        case 'fade':
            ctx.globalAlpha = 1 - progress * 0.3;
            break;

        case 'slideLeft':
            ctx.translate(-progress * width, 0);
            break;
    }

    // Draw image centered and fill canvas
    const imgRatio = img.width / img.height;
    const canvasRatio = width / height;
    let drawWidth, drawHeight, offsetX, offsetY;

    if (imgRatio > canvasRatio) {
        drawHeight = height;
        drawWidth = height * imgRatio;
        offsetX = (width - drawWidth) / 2;
        offsetY = 0;
    } else {
        drawWidth = width;
        drawHeight = width / imgRatio;
        offsetX = 0;
        offsetY = (height - drawHeight) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

    ctx.restore();
}

// Video Creation
async function createVideo() {
    if (state.images.length === 0) return;

    progressSection.style.display = 'block';
    actionButtons.style.display = 'none';
    createBtn.disabled = true;

    try {
        const result = await renderVideoFrames();
        displayVideo(result.blob, result.mimeType);
    } catch (error) {
        console.error('Error creating video:', error);
        alert('Error creating video. Please try again.');
        progressSection.style.display = 'none';
        actionButtons.style.display = 'flex';
        createBtn.disabled = false;
    }
}

async function renderVideoFrames() {
    const fps = parseInt(fpsSelect.value);
    const duration = parseFloat(durationSlider.value);
    const width = parseInt(resolutionSelect.value);
    const height = Math.round(width * 9 / 16);
    const framesPerImage = Math.max(1, Math.round(fps * duration));
    const totalFrames = framesPerImage * state.images.length;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const probe = document.createElement('canvas');
    const probeStream = probe.captureStream(0);
    const canRequestFrame = typeof probeStream.getVideoTracks()[0]?.requestFrame === 'function';
    probeStream.getTracks().forEach(track => track.stop());

    const stream = canRequestFrame ? canvas.captureStream(0) : canvas.captureStream(fps);
    const videoTrack = stream.getVideoTracks()[0];
    let combinedStream = stream;
    let audioContext = null;

    if (state.audioFile) {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            audioContext = new AudioContextClass();
            const audioBuffer = await state.audioFile.arrayBuffer();
            const buffer = await audioContext.decodeAudioData(audioBuffer);
            const source = audioContext.createBufferSource();
            source.buffer = buffer;

            const destination = audioContext.createMediaStreamDestination();
            source.connect(destination);

            const audioStream = destination.stream;
            combinedStream = new MediaStream([...stream.getVideoTracks(), ...audioStream.getAudioTracks()]);
            source.start(0);
        } catch (error) {
            console.warn('Could not add audio to video:', error);
            if (audioContext) {
                try { await audioContext.close(); } catch (e) {}
            }
            audioContext = null;
            combinedStream = stream;
        }
    }

    const isTypeSupported = (type) => typeof MediaRecorder.isTypeSupported === 'function'
        ? MediaRecorder.isTypeSupported(type)
        : true;
    const mimeCandidates = [
        'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
        'video/webm;codecs=vp9,opus',
        'video/webm;codecs=vp8,opus',
        'video/webm'
    ];
    const mimeType = mimeCandidates.find(isTypeSupported) || '';
    const recorderOptions = { videoBitsPerSecond: 2500000 };
    if (mimeType) recorderOptions.mimeType = mimeType;

    return new Promise((resolve, reject) => {
        const mediaRecorder = new MediaRecorder(combinedStream, recorderOptions);
        const chunks = [];
        mediaRecorder.ondataavailable = (e) => {
            if (e.data && e.data.size > 0) chunks.push(e.data);
        };
        mediaRecorder.onstop = () => {
            const type = mediaRecorder.mimeType || 'video/webm';
            const blob = new Blob(chunks, { type });
            if (audioContext) {
                audioContext.close().catch(() => {});
            }
            stream.getTracks().forEach(track => track.stop());
            resolve({ blob, mimeType: type });
        };
        mediaRecorder.onerror = (event) => {
            if (audioContext) {
                audioContext.close().catch(() => {});
            }
            stream.getTracks().forEach(track => track.stop());
            reject(event.error || new Error('MediaRecorder error'));
        };

        mediaRecorder.start();

        const ctx = canvas.getContext('2d');
        const frameDuration = 1000 / fps;
        const startTime = performance.now();

        const renderFrame = (frameIndex) => {
            const progress = frameIndex / totalFrames;
            drawVideoFrame(ctx, progress, width, height);

            if (canRequestFrame && videoTrack) {
                videoTrack.requestFrame();
            }

            document.getElementById('progressFill').style.width = (progress * 100) + '%';
            document.getElementById('progressText').textContent = Math.round(progress * 100) + '%';

            if (frameIndex + 1 < totalFrames) {
                const nextFrameTime = startTime + (frameIndex + 1) * frameDuration;
                const delay = Math.max(0, nextFrameTime - performance.now());
                setTimeout(() => renderFrame(frameIndex + 1), delay);
            } else {
                mediaRecorder.stop();
            }
        };

        renderFrame(0);
    });
}

function drawVideoFrame(ctx, progress, width, height) {
    const totalDuration = state.images.length * parseFloat(durationSlider.value);
    const elapsedTime = progress * totalDuration;

    let currentTime = 0;
    let imageIndex = 0;

    for (let i = 0; i < state.images.length; i++) {
        if (elapsedTime < currentTime + parseFloat(durationSlider.value)) {
            imageIndex = i;
            break;
        }
        currentTime += parseFloat(durationSlider.value);
    }

    const imageProgress = (elapsedTime - currentTime) / parseFloat(durationSlider.value);
    const imageData = state.images[imageIndex];
    const image = imageData.img;

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);

    if (imageData.talking) {
        const mouthOpen = Math.abs(Math.sin(imageProgress * Math.PI * 8)) * 0.8 + (Math.random() * 0.2);
        drawTalkingHeadFrame(ctx, image, width, height, mouthOpen);
    } else {
        // Draw with motion effect
        ctx.save();

        const effect = effectSelect.value;
        switch (effect) {
            case 'zoomIn':
                const zoomScale = 1 + imageProgress * 0.3;
                ctx.translate(width / 2, height / 2);
                ctx.scale(zoomScale, zoomScale);
                ctx.translate(-width / 2, -height / 2);
                break;

            case 'zoomOut':
                const zoomOutScale = 1 + (1 - imageProgress) * 0.3;
                ctx.translate(width / 2, height / 2);
                ctx.scale(zoomOutScale, zoomOutScale);
                ctx.translate(-width / 2, -height / 2);
                break;

            case 'panLeft':
                ctx.translate(-imageProgress * width * 0.2, 0);
                break;

            case 'panRight':
                ctx.translate(imageProgress * width * 0.2, 0);
                break;

            case 'fade':
                ctx.globalAlpha = 1 - imageProgress * 0.3;
                break;

            case 'slideLeft':
                ctx.translate(-imageProgress * width, 0);
                break;
        }

        const imgRatio = image.width / image.height;
        const canvasRatio = width / height;
        let drawWidth, drawHeight, offsetX, offsetY;

        if (imgRatio > canvasRatio) {
            drawHeight = height;
            drawWidth = height * imgRatio;
            offsetX = (width - drawWidth) / 2;
            offsetY = 0;
        } else {
            drawWidth = width;
            drawHeight = width / imgRatio;
            offsetX = 0;
            offsetY = (height - drawHeight) / 2;
        }

        ctx.drawImage(image, offsetX, offsetY, drawWidth, drawHeight);
        ctx.restore();
    }
}

function drawTalkingHeadFrame(ctx, img, width, height, mouthOpen) {
    // Draw and scale image to fill canvas
    const imgRatio = img.width / img.height;
    const canvasRatio = width / height;
    let drawWidth, drawHeight, offsetX, offsetY;

    if (imgRatio > canvasRatio) {
        drawHeight = height;
        drawWidth = height * imgRatio;
        offsetX = (width - drawWidth) / 2;
        offsetY = 0;
    } else {
        drawWidth = width;
        drawHeight = width / imgRatio;
        offsetX = 0;
        offsetY = (height - drawHeight) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

    // Draw animated mouth indicator
    const mouthX = width / 2;
    const mouthBaseline = height * 0.7;
    const mouthRadius = mouthOpen * 15;
    
    ctx.fillStyle = `rgba(255, 100, 100, ${mouthOpen * 0.6})`;
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthBaseline, mouthRadius * 1.5, mouthRadius, 0, 0, Math.PI * 2);
    ctx.fill();
}

function displayVideo(blob, mimeType = 'video/webm') {
    progressSection.style.display = 'none';
    downloadSection.style.display = 'block';

    if (resultVideo.src && resultVideo.src.startsWith('blob:')) {
        URL.revokeObjectURL(resultVideo.src);
    }

    const url = URL.createObjectURL(blob);
    resultVideo.src = url;

    const extension = mimeType.includes('mp4') ? 'mp4' : 'webm';
    downloadBtn.href = url;
    downloadBtn.download = `video-${Date.now()}.${extension}`;
}

function resetApp() {
    stopPreview();
    stopSpeech();

    if (state.audioElement) {
        state.audioElement.pause();
        URL.revokeObjectURL(state.audioElement.src);
        state.audioElement = null;
    }

    if (state.videoAudioContext) {
        state.videoAudioContext.close().catch(() => {});
        state.videoAudioContext = null;
    }

    state.images = [];
    state.isPlaying = false;
    state.currentFrame = 0;
    state.talkingHeadImage = null;
    state.isSpeaking = false;
    state.audioFile = null;
    state.isAudioPlaying = false;

    if (state.animationId) {
        cancelAnimationFrame(state.animationId);
    }
    if (state.talkingAnimationId) {
        cancelAnimationFrame(state.talkingAnimationId);
    }

    window.speechSynthesis.cancel();

    imageInput.value = '';
    audioInput.value = '';
    imagesList.innerHTML = '';

    if (resultVideo.src && resultVideo.src.startsWith('blob:')) {
        URL.revokeObjectURL(resultVideo.src);
    }
    resultVideo.removeAttribute('src');
    resultVideo.load();
    downloadBtn.removeAttribute('href');

    speechText.value = '';
    charCount.textContent = '0';
    document.getElementById('progressFill').style.width = '0%';
    document.getElementById('progressText').textContent = '0%';

    imagesListSection.style.display = 'none';
    settingsSection.style.display = 'none';
    previewSection.style.display = 'none';
    actionButtons.style.display = 'none';
    progressSection.style.display = 'none';
    downloadSection.style.display = 'none';
    talkingSection.style.display = 'none';
    audioSection.style.display = 'none';
    audioUploadArea.style.display = 'block';
    audioPlayer.style.display = 'none';
    audioFileName.textContent = 'No audio selected';
    audioDuration.textContent = '--:--';
    playAudioBtn.disabled = false;
    pauseAudioBtn.disabled = true;

    playBtn.disabled = false;
    stopBtn.disabled = true;
    createBtn.disabled = true;
    previewSpeechBtn.disabled = false;
    stopSpeechBtn.disabled = true;
}

// ========== TALKING HEAD FUNCTIONS ==========

function initializeVoices() {
    const synth = window.speechSynthesis;
    synth.onvoiceschanged = populateVoiceList;
    populateVoiceList();
}

function populateVoiceList() {
    const synth = window.speechSynthesis;
    const voices = synth.getVoices();
    voiceSelect.innerHTML = '';
    
    voices.forEach((voice, index) => {
        const option = document.createElement('option');
        option.textContent = `${voice.name} (${voice.lang})`;
        option.value = index;
        voiceSelect.appendChild(option);
    });
}

function previewSpeech() {
    const text = speechText.value.trim();
    if (!text) {
        alert('Please enter some text for the person to say');
        return;
    }

    if (state.isSpeaking) {
        stopSpeech();
        return;
    }

    const image = state.talkingHeadImage || state.images[0];
    if (!image) return;

    const rate = parseFloat(speechRate.value);
    const pitch = parseFloat(speechPitch.value);
    const voiceIndex = parseInt(voiceSelect.value);

    image.talking = { text, rate, pitch, voiceIndex };

    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    if (voices[voiceIndex]) {
        utterance.voice = voices[voiceIndex];
    }

    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = 1;

    previewSpeechBtn.disabled = true;
    stopSpeechBtn.disabled = false;
    state.isSpeaking = true;
    audioIndicator.style.display = 'block';

    animateTalkingHead(talkingCanvas, image.img, rate);

    utterance.onend = () => {
        state.isSpeaking = false;
        previewSpeechBtn.disabled = false;
        stopSpeechBtn.disabled = true;
        audioIndicator.style.display = 'none';
        if (state.talkingAnimationId) {
            cancelAnimationFrame(state.talkingAnimationId);
        }
        drawTalkingHead(talkingCanvas, image.img, 0);
        renderImagesList();
    };

    utterance.onerror = (event) => {
        console.error('Speech error:', event.error);
        state.isSpeaking = false;
        previewSpeechBtn.disabled = false;
        stopSpeechBtn.disabled = true;
        audioIndicator.style.display = 'none';
    };

    synth.speak(utterance);
    state.speechUtterance = utterance;
}

function stopSpeech() {
    const synth = window.speechSynthesis;
    synth.cancel();
    state.isSpeaking = false;
    previewSpeechBtn.disabled = false;
    stopSpeechBtn.disabled = true;
    audioIndicator.style.display = 'none';

    if (state.talkingAnimationId) {
        cancelAnimationFrame(state.talkingAnimationId);
    }

    const image = state.talkingHeadImage || state.images[0];
    if (image) {
        drawTalkingHead(talkingCanvas, image.img, 0);
    }
}

function animateTalkingHead(canvas, img, speechRate) {
    const startTime = Date.now();
    const baseDuration = 3000 / speechRate; // Base animation duration
    
    const animate = () => {
        const elapsed = Date.now() - startTime;
        const progress = (elapsed % baseDuration) / baseDuration;
        
        // Create mouth movement pattern
        const mouthOpen = Math.abs(Math.sin(progress * Math.PI * 8)) * 0.8 + Math.random() * 0.2;
        
        drawTalkingHead(canvas, img, mouthOpen);
        
        if (state.isSpeaking) {
            state.talkingAnimationId = requestAnimationFrame(animate);
        }
    };
    
    animate();
}

function drawTalkingHead(canvas, img, mouthOpen) {
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Draw image background
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);

    // Draw and scale image to fill canvas
    const imgRatio = img.width / img.height;
    const canvasRatio = width / height;
    let drawWidth, drawHeight, offsetX, offsetY;

    if (imgRatio > canvasRatio) {
        drawHeight = height;
        drawWidth = height * imgRatio;
        offsetX = (width - drawWidth) / 2;
        offsetY = 0;
    } else {
        drawWidth = width;
        drawHeight = width / imgRatio;
        offsetX = 0;
        offsetY = (height - drawHeight) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);

    // Draw animated mouth indicator (simple circle that grows)
    const mouthX = width / 2;
    const mouthBaseline = height * 0.7;
    
    // Animated mouth size based on speech
    const mouthRadius = mouthOpen * 15;
    
    ctx.fillStyle = `rgba(255, 100, 100, ${mouthOpen * 0.6})`;
    ctx.beginPath();
    ctx.ellipse(mouthX, mouthBaseline, mouthRadius * 1.5, mouthRadius, 0, 0, Math.PI * 2);
    ctx.fill();

    // Add eye blink effect for more life-like animation
    const blinkChance = Math.random();
    if (blinkChance > 0.95) {
        const eyeLeftX = width * 0.35;
        const eyeRightX = width * 0.65;
        const eyeY = height * 0.4;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(eyeLeftX - 8, eyeY - 2, 16, 4);
        ctx.fillRect(eyeRightX - 8, eyeY - 2, 16, 4);
    }
}

function removeTalking() {
    const image = state.talkingHeadImage;
    if (image) {
        image.talking = null;
        talkingSection.style.display = 'none';
        speechText.value = '';
        charCount.textContent = '0';
        stopSpeech();
        renderImagesList();
    }
}

function selectImageForTalking(index) {
    state.talkingHeadImage = state.images[index];
    talkingSection.style.display = 'block';

    const targetImg = state.talkingHeadImage.img;
    talkingCanvas.width = 400;
    talkingCanvas.height = 500;

    const ctx = talkingCanvas.getContext('2d');
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 400, 500);

    const imgRatio = targetImg.width / targetImg.height;
    const canvasRatio = 400 / 500;
    let drawWidth, drawHeight, offsetX, offsetY;

    if (imgRatio > canvasRatio) {
        drawHeight = 500;
        drawWidth = 500 * imgRatio;
        offsetX = (400 - drawWidth) / 2;
        offsetY = 0;
    } else {
        drawWidth = 400;
        drawHeight = 400 / imgRatio;
        offsetX = 0;
        offsetY = (500 - drawHeight) / 2;
    }

    ctx.drawImage(targetImg, offsetX, offsetY, drawWidth, drawHeight);

    const talking = state.talkingHeadImage.talking;
    if (talking) {
        speechText.value = talking.text || '';
        charCount.textContent = speechText.value.length;
        if (Number.isInteger(talking.voiceIndex) && talking.voiceIndex >= 0 && talking.voiceIndex < voiceSelect.options.length) {
            voiceSelect.value = talking.voiceIndex;
        }
        if (Number.isFinite(talking.rate)) {
            speechRate.value = talking.rate;
            rateValue.textContent = parseFloat(speechRate.value).toFixed(1) + 'x';
        }
        if (Number.isFinite(talking.pitch)) {
            speechPitch.value = talking.pitch;
            pitchValue.textContent = parseFloat(speechPitch.value).toFixed(1) + 'x';
        }
    } else {
        speechText.value = '';
        charCount.textContent = '0';
    }

    talkingSection.scrollIntoView({ behavior: 'smooth' });
}

// Initialize
console.log('Picture to Video Converter ready!');
