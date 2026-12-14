// MUSIC PLAYER
const trackList = [
  {
    title: "Future Bass | Flow",
    artist: "Zenvau",
    art: "images/flow.png",
    url: "audio/(Future Bass) Zenvau - Flow.mp3"
  },
  {
    title: "D&B | Blue Skies",
    artist: "Zenvau",
    art: "images/flow.png",
    url: "audio/Zenvau - Blue Skies.mp3"
  },
  {
    title: "D&B | River Flows In You",
    artist: "Zenvau",
    art: "images/river-flows.png",
    url: "audio/(D&B) River Flows In You (Zenvau Remix).mp3"
  },
  {
    title: "Future Bass | Chiisana Koi no Uta (Zenvau Remix)",
    artist: "MONGOL800, Rie Takahashi",
    art: "images/chiisana.png",
    url: "audio/Chiisana Koi no Uta (Zenvau Remix).mp3"
  },
  {
    title: "D&B | A Centimetre Apart (Zenvau Remix)",
    artist: "Cloudier",
    art: "images/centimetre.jpg",
    url: "audio/Cloudier - A Centimetre Apart - Zenvau Remix.mp3"
  },
  {
    title: "D&B | Less Than 3  (Zenvau Remix)",
    artist: "S3RL feat. Sara",
    art: "images/lessthan3.jpg",
    url: "audio/S3RL - Less Than 3 (Zenvau Remix).mp3"
  },
  {
    title: "Chillstep | Daybreak",
    artist: "SILK||KEY",
    art: "images/daybreak.png",
    url: "audio/SILK KEY - Daybreak.mp3"
  },
  {
    title: "Drumstep | Brighter Than The Sun",
    artist: "Zenvau",
    art: "images/nuke-cannon.png",
    url: "audio/brighter-than-the-sun.mp3"
  }
];

let currentTrackIndex = 0;
let isPlaying = false;

//UI ELEMENTS
const audio = document.getElementById("audio-element");
const albumArt = document.getElementById("album-art");
const trackTitle = document.getElementById("track-title");
const trackArtist = document.getElementById("track-artist");
const playBtn = document.getElementById("play-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const seekSlider = document.getElementById("seek-slider");
const volumeSlider = document.getElementById("volume-slider");
const volumeIcon = document.getElementById("volume-icon");
const currentTimeDisplay = document.getElementById("current-time");
const totalDurationDisplay = document.getElementById("total-duration");
const playlistQueue = document.getElementById("playlist-queue");

// VISUALIZER ELEMENTS & STATE
const visualizer = document.getElementById("visualizer");
const BAR_COUNT = 32;
const bars = [];
let audioCtx;
let analyser;
let dataArray;
let isVisualizerInit = false;

function initVisualizerBars() {
  for (let i = 0; i < BAR_COUNT; i++) {
    const bar = document.createElement("span");
    visualizer.appendChild(bar);
    bars.push(bar);
  }
}

function setupAudioContext() {
  if (!isVisualizerInit) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();

    const source = audioCtx.createMediaElementSource(audio);
    source.connect(analyser);
    analyser.connect(audioCtx.destination);

    analyser.fftSize = 128;
    dataArray = new Uint8Array(analyser.frequencyBinCount);
    isVisualizerInit = true;
  }

  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function renderVisualizer() {
  if (!isPlaying) {
    resetVisualizer();
    return;
  }

  requestAnimationFrame(renderVisualizer);
  analyser.getByteFrequencyData(dataArray);

  for (let i = 0; i < BAR_COUNT; i++) {
    const value = dataArray[i] || 0;
    const scale = Math.max(0.05, value / 255);
    bars[i].style.transform = `scaleY(${scale})`;
  }
}

function resetVisualizer() {
  for (let i = 0; i < BAR_COUNT; i++) {
    bars[i].style.transform = "scaleY(0.05)";
  }
}

//PLAYER INIT
function initPlayer() {
  initVisualizerBars();
  renderPlaylist();
  loadTrack(currentTrackIndex);
  audio.volume = volumeSlider.value; // Sync layout start volume
}

//PLAYLIST ELEMENTS RENDER
function renderPlaylist() {
  playlistQueue.innerHTML = "";
  trackList.forEach((track, index) => {
    const li = document.createElement("li");
    li.dataset.index = index;
    li.innerHTML = `
      <div>${track.title}</div>
      <span class="artist">${track.artist}</span>
    `;
    li.addEventListener("click", () => {
      currentTrackIndex = index;
      loadTrack(currentTrackIndex);
      playAudio();
    });
    playlistQueue.appendChild(li);
  });
}

//TRACK DATA TO UI
function loadTrack(index) {
  const track = trackList[index];
  audio.src = track.url;
  trackTitle.textContent = track.title;
  trackArtist.textContent = track.artist;
  albumArt.src = track.art;

  //VISUAL HIGHLIGHTS
  document.querySelectorAll("#playlist-queue li").forEach((li, idx) => {
    li.classList.toggle("active", idx === index);
  });

  //SLIDER RESET
  seekSlider.value = 0;
  currentTimeDisplay.textContent = "0:00";
}

//AUDIO CONTROLS
function togglePlay() {
  if (isPlaying) {
    pauseAudio();
  } else {
    playAudio();
  }
}

function playAudio() {
  setupAudioContext();
  audio.play().then(() => {
    isPlaying = true;
    playBtn.textContent = '⏸';
    renderVisualizer();
  }).catch(err => console.log("Playback error: ", err));
  visualizer.classList.remove("paused");
}

function pauseAudio() {
  audio.pause();
  isPlaying = false;
  playBtn.textContent = '▶';
  resetVisualizer();
  visualizer.classList.add("paused");
}


function nextTrack() {
  currentTrackIndex = (currentTrackIndex + 1) % trackList.length;
  loadTrack(currentTrackIndex);
  if (isPlaying) playAudio();
}

function prevTrack() {
  currentTrackIndex = (currentTrackIndex - 1 + trackList.length) % trackList.length;
  loadTrack(currentTrackIndex);
  if (isPlaying) playAudio();
}

//TRACK TIME FORMAT
function formatTime(seconds) {
  if (isNaN(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

//TRACK SYNC TIME UPDATE
audio.addEventListener("timeupdate", () => {
  if (!isNaN(audio.duration)) {
    seekSlider.value = (audio.currentTime / audio.duration) * 100;
    currentTimeDisplay.textContent = formatTime(audio.currentTime);
  }
});

audio.addEventListener("loadedmetadata", () => {
  totalDurationDisplay.textContent = formatTime(audio.duration);
});

// Update runtime timestamp position when a user drags seek range bar slider
seekSlider.addEventListener("input", () => {
  audio.currentTime = (seekSlider.value / 100) * audio.duration;
});

// Auto skip track progression execution loop step
audio.addEventListener("ended", nextTrack);

//VOLUME
volumeSlider.addEventListener("input", (e) => {
  const value = e.target.value;
  audio.volume = value;

  if (value == 0) {
    volumeIcon.className = "fas fa-volume-mute";
  } else if (value < 0.4) {
    volumeIcon.className = "fas fa-volume-down";
  } else {
    volumeIcon.className = "fas fa-volume-up";
  }
});

//MAIN CONTROLS
playBtn.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", nextTrack);
prevBtn.addEventListener("click", prevTrack);

window.onload = initPlayer;


