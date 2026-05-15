// State management
const state = {
    images: [],
    isPlaying: false,
    currentFrame: 0,
    animationId: null,
    talkingHeads: {},  // Store talking head data per image
    isSpeaking: false,
    speechUtterance: null,
    talkingAnimationId: null,
    mouthPosition: 0,  // 0-10 for mouth open level
    blinkState: 0,
    eyesOpen: true,
    audioFile: null,  // Background audio file
    audioElement: null,  // Audio element for playback
    isAudioPlaying: false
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
    const files = Array.from(e.target.files);
    addImages(files);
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
                    duration: parseFloat(durationSlider.value)
                });
                renderImagesList();
                updateUI();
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
        const isTalking = state.talkingHeads[index];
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
        item.addEventListener('click', () => selectImageForTalking(index));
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
    state.images.splice(index, 1);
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

    // Update UI
    audioFileName.textContent = file.name;
    audioUploadArea.style.display = 'none';
    audioPlayer.style.display = 'block';
    audioSection.style.display = 'block';

    // Get duration when loaded
    state.audioElement.addEventListener('loadedmetadata', () => {
        const minutes = Math.floor(state.audioElement.duration / 60);
        const seconds = Math.floor(state.audioElement.duration % 60);
        audioDuration.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    });
}

function playAudio() {
    if (state.audioElement) {
        state.audioElement.play();
        state.isAudioPlaying = true;
        playAudioBtn.disabled = true;
        pauseAudioBtn.disabled = false;
    }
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
        state.audioElement.play();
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
    drawPreview(0);

    // Stop audio if playing
    if (state.audioElement) {
        state.audioElement.pause();
        state.audioElement.currentTime = 0;
    }
}

function animatePreview() {
    if (!state.isPlaying) return;

    const fps = parseInt(fpsSelect.value);
    const duration = parseFloat(durationSlider.value);
    const totalFrames = fps * duration * state.images.length;

    drawPreview(state.currentFrame / totalFrames);

    state.currentFrame++;
    if (state.currentFrame < totalFrames) {
        state.animationId = requestAnimationFrame(animatePreview);
    } else {
        state.isPlaying = false;
        playBtn.disabled = false;
        stopBtn.disabled = true;
    }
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
        const videoBlob = await renderVideoFrames();
        displayVideo(videoBlob);
    } catch (error) {
        console.error('Error creating video:', error);
        alert('Error creating video. Please try again.');
        progressSection.style.display = 'none';
        actionButtons.style.display = 'flex';
        createBtn.disabled = false;
    }
}

async function renderVideoFrames() {
    return new Promise(async (resolve) => {
        const fps = parseInt(fpsSelect.value);
        const duration = parseFloat(durationSlider.value);
        const width = parseInt(resolutionSelect.value);
        const height = Math.round(width * 9 / 16);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const stream = canvas.captureStream(fps);

        let combinedStream = stream;

        // If audio is available, combine it with video
        if (state.audioFile) {
            try {
                const audioContext = new AudioContext();
                const audioBuffer = await state.audioFile.arrayBuffer();
                const audioBufferSource = audioContext.createBufferSource();
                const buffer = await audioContext.decodeAudioData(audioBuffer);
                audioBufferSource.buffer = buffer;

                const destination = audioContext.createMediaStreamDestination();
                audioBufferSource.connect(destination);

                // Combine video and audio streams
                const audioStream = destination.stream;
                combinedStream = new MediaStream([...stream.getVideoTracks(), ...audioStream.getAudioTracks()]);

                // Start audio playback synchronized with video
                audioBufferSource.start(0);
            } catch (error) {
                console.warn('Could not add audio to video:', error);
                // Fall back to video only
            }
        }

        const mediaRecorder = new MediaRecorder(combinedStream, {
            mimeType: 'video/webm;codecs=vp8,opus',
            videoBitsPerSecond: 2500000
        });

        const chunks = [];
        mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
        mediaRecorder.onstop = () => {
            const blob = new Blob(chunks, { type: 'video/webm' });
            resolve(blob);
        };

        mediaRecorder.start();

        const ctx = canvas.getContext('2d');
        const totalFrames = fps * duration * state.images.length;
        let frameCount = 0;

        function renderFrame() {
            const progress = frameCount / totalFrames;
            drawVideoFrame(ctx, progress, width, height);

            document.getElementById('progressFill').style.width = (progress * 100) + '%';
            document.getElementById('progressText').textContent = Math.round(progress * 100) + '%';

            frameCount++;

            if (frameCount < totalFrames) {
                setTimeout(renderFrame, 1000 / fps);
            } else {
                mediaRecorder.stop();
            }
        }

        renderFrame();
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
    const image = state.images[imageIndex].img;

    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, width, height);

    // Check if this image has a talking head
    if (state.talkingHeads[imageIndex]) {
        // Draw talking head animation
        const talkingData = state.talkingHeads[imageIndex];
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

function displayVideo(blob) {
    progressSection.style.display = 'none';
    downloadSection.style.display = 'block';

    const url = URL.createObjectURL(blob);
    resultVideo.src = url;

    // Create download link
    downloadBtn.href = url;
    downloadBtn.download = `video-${Date.now()}.webm`;
}

function resetApp() {
    state.images = [];
    state.isPlaying = false;
    state.currentFrame = 0;
    state.talkingHeads = {};
    state.isSpeaking = false;
    state.talkingHeadIndex = undefined;
    state.audioFile = null;
    state.audioElement = null;
    state.isAudioPlaying = false;
    
    if (state.animationId) {
        cancelAnimationFrame(state.animationId);
    }
    
    if (state.talkingAnimationId) {
        cancelAnimationFrame(state.talkingAnimationId);
    }

    if (state.audioElement) {
        state.audioElement.pause();
        URL.revokeObjectURL(state.audioElement.src);
    }

    window.speechSynthesis.cancel();

    imageInput.value = '';
    audioInput.value = '';
    imagesList.innerHTML = '';
    resultVideo.src = '';
    speechText.value = '';
    charCount.textContent = '0';

    imagesListSection.style.display = 'none';
    settingsSection.style.display = 'none';
    previewSection.style.display = 'none';
    actionButtons.style.display = 'none';
    progressSection.style.display = 'none';
    downloadSection.style.display = 'none';
    talkingSection.style.display = 'none';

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

    const currentImageIndex = state.talkingHeadIndex !== undefined ? state.talkingHeadIndex : 0;
    
    // Save this talking head data
    state.talkingHeads[currentImageIndex] = {
        text: text,
        rate: parseFloat(speechRate.value),
        pitch: parseFloat(speechPitch.value),
        voiceIndex: parseInt(voiceSelect.value)
    };

    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices();
    const selectedVoiceIndex = parseInt(voiceSelect.value);
    
    if (voices[selectedVoiceIndex]) {
        utterance.voice = voices[selectedVoiceIndex];
    }

    utterance.rate = parseFloat(speechRate.value);
    utterance.pitch = parseFloat(speechPitch.value);
    utterance.volume = 1;
    
    previewSpeechBtn.disabled = true;
    stopSpeechBtn.disabled = false;
    state.isSpeaking = true;
    audioIndicator.style.display = 'block';

    // Start talking animation
    animateTalkingHead(talkingCanvas, state.images[currentImageIndex].img, utterance.rate);

    utterance.onend = () => {
        state.isSpeaking = false;
        previewSpeechBtn.disabled = false;
        stopSpeechBtn.disabled = true;
        audioIndicator.style.display = 'none';
        if (state.talkingAnimationId) {
            cancelAnimationFrame(state.talkingAnimationId);
        }
        // Draw neutral face
        drawTalkingHead(talkingCanvas, state.images[currentImageIndex].img, 0);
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

    const currentImageIndex = state.talkingHeadIndex !== undefined ? state.talkingHeadIndex : 0;
    drawTalkingHead(talkingCanvas, state.images[currentImageIndex].img, 0);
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
    const currentImageIndex = state.talkingHeadIndex || 0;
    if (state.images[currentImageIndex]) {
        delete state.talkingHeads[currentImageIndex];
        talkingSection.style.display = 'none';
        speechText.value = '';
        charCount.textContent = '0';
        stopSpeech();
    }
}

function selectImageForTalking(index) {
    state.talkingHeadIndex = index;
    talkingSection.style.display = 'block';
    
    // Draw initial talking canvas
    const targetImg = state.images[index].img;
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
    
    // Load previous speech text if exists
    if (state.talkingHeads[index]) {
        speechText.value = state.talkingHeads[index].text || '';
        charCount.textContent = speechText.value.length;
    } else {
        speechText.value = '';
        charCount.textContent = '0';
    }
    
    // Scroll to talking section
    talkingSection.scrollIntoView({ behavior: 'smooth' });
}

// Initialize
console.log('Picture to Video Converter ready!');
