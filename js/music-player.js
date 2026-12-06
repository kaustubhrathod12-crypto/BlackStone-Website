(function () {
  var songs = [
    {
      title: 'Kool Kats',
      src: 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Kool_Kats_%28MacLeod%2C_Kevin%29_%28ISRC_USUAN1100601%29.oga'
    },
    {
      title: 'Tiki Bar Mixer',
      src: 'https://upload.wikimedia.org/wikipedia/commons/a/a4/Tiki_Bar_Mixer_by_Kevin_MacLeod.ogg'
    },
    {
      title: 'Rainy Mood and Jazz',
      src: 'https://upload.wikimedia.org/wikipedia/commons/5/5e/Rainy_Mood_and_Jazz_Music_by_Tripacer.oga'
    },
    {
      title: 'Aesthetic',
      src: 'https://upload.wikimedia.org/wikipedia/commons/5/54/DreamHeaven_-_Aesthetic.ogg'
    },
    {
      title: 'Painful Path to the Light',
      src: 'https://upload.wikimedia.org/wikipedia/commons/d/de/MusicLFiles_-_Painful_Path_to_the_Light.ogg'
    }
  ];

  var storageKey = 'blackstone.music-player';
  var savedState = readSavedState();
  var currentIndex = savedState ? savedState.trackIndex : 0;
  var playbackWanted = savedState ? savedState.isPlaying : false;
  var resumeTime = savedState ? savedState.currentTime : 0;
  var restorePending = !!savedState;
  var metadataLoaded = false;
  var pageLoaded = document.readyState === 'complete';
  var lastPersistedTime = 0;
  var trackLoadId = 0;
  var isNavigating = false;
  var dock = document.createElement('section');
  var trackInfo = document.createElement('div');
  var title = document.createElement('h2');
  var status = document.createElement('p');
  var progressRow = document.createElement('div');
  var progress = document.createElement('input');
  var elapsed = document.createElement('span');
  var duration = document.createElement('span');
  var controls = document.createElement('div');
  var previousButton = document.createElement('button');
  var playButton = document.createElement('button');
  var nextButton = document.createElement('button');
  var audio = document.createElement('audio');

  dock.className = 'music-dock';
  dock.setAttribute('aria-label', 'BlackStone music player');
  trackInfo.className = 'music-track-info';
  title.className = 'music-title';
  title.setAttribute('aria-live', 'polite');
  status.className = 'music-status';
  status.setAttribute('aria-live', 'polite');
  status.hidden = true;
  progressRow.className = 'music-progress-row';
  progress.className = 'music-progress';
  progress.type = 'range';
  progress.min = '0';
  progress.max = '100';
  progress.value = '0';
  progress.disabled = true;
  progress.setAttribute('aria-label', 'Song progress');
  elapsed.className = 'music-time';
  duration.className = 'music-time';
  controls.className = 'music-transport';
  audio.preload = 'metadata';
  audio.hidden = true;
  audio.setAttribute('aria-hidden', 'true');

  previousButton.type = 'button';
  previousButton.className = 'music-control';
  previousButton.setAttribute('aria-label', 'Previous song');
  previousButton.title = 'Previous song';
  previousButton.textContent = '⏮';
  playButton.type = 'button';
  playButton.className = 'music-control music-play';
  playButton.setAttribute('aria-label', 'Play song');
  playButton.title = 'Play song';
  playButton.textContent = '▶';
  nextButton.type = 'button';
  nextButton.className = 'music-control';
  nextButton.setAttribute('aria-label', 'Next song');
  nextButton.title = 'Next song';
  nextButton.textContent = '⏭';

  trackInfo.appendChild(title);
  trackInfo.appendChild(status);
  progressRow.appendChild(elapsed);
  progressRow.appendChild(progress);
  progressRow.appendChild(duration);
  controls.appendChild(previousButton);
  controls.appendChild(playButton);
  controls.appendChild(nextButton);
  dock.appendChild(trackInfo);
  dock.appendChild(progressRow);
  dock.appendChild(controls);
  dock.appendChild(audio);
  document.body.appendChild(dock);
  document.body.classList.add('has-music-dock');

  function readSavedState() {
    try {
      var raw = window.sessionStorage.getItem(storageKey);
      if (!raw) return null;

      var state;
      try {
        state = JSON.parse(raw);
      } catch (error) {
        console.error('Could not parse saved music player state.', error);
        window.sessionStorage.removeItem(storageKey);
        return null;
      }

      if (!state || !Number.isInteger(state.trackIndex) ||
          state.trackIndex < 0 || state.trackIndex >= songs.length ||
          !isFinite(state.currentTime) || state.currentTime < 0 ||
          typeof state.isPlaying !== 'boolean') {
        console.warn('Ignoring invalid saved music player state.');
        window.sessionStorage.removeItem(storageKey);
        return null;
      }

      return state;
    } catch (error) {
      console.error('Could not access saved music player state.', error);
      return null;
    }
  }

  function saveState() {
    try {
      var currentTime = audio.currentTime;
      window.sessionStorage.setItem(storageKey, JSON.stringify({
        trackIndex: currentIndex,
        currentTime: isFinite(currentTime) ? currentTime : resumeTime,
        isPlaying: playbackWanted
      }));
    } catch (error) {
      console.error('Could not save music player state.', error);
    }
  }

  function formatTime(seconds) {
    if (!isFinite(seconds) || seconds < 0) return '0:00';
    var minutes = Math.floor(seconds / 60);
    var remainder = Math.floor(seconds % 60);
    return minutes + ':' + (remainder < 10 ? '0' : '') + remainder;
  }

  function setStatus(message) {
    status.textContent = message;
    status.hidden = !message;
  }

  function setPlayButton(isPlaying) {
    playButton.textContent = isPlaying ? '⏸' : '▶';
    playButton.setAttribute('aria-label', isPlaying ? 'Pause song' : 'Play song');
    playButton.title = isPlaying ? 'Pause song' : 'Play song';
  }

  function updateProgress() {
    var total = audio.duration;
    var current = audio.currentTime;
    elapsed.textContent = formatTime(current);
    duration.textContent = formatTime(total);
    progress.value = total > 0 ? String(Math.round(current / total * 100)) : '0';

    if (!audio.paused && current - lastPersistedTime >= 1) {
      resumeTime = current;
      lastPersistedTime = current;
      saveState();
    }
  }

  function resumeWhenReady() {
    if (!restorePending || !metadataLoaded || !pageLoaded) return;
    restorePending = false;

    if (resumeTime > 0 && isFinite(audio.duration) && audio.duration > 0) {
      audio.currentTime = Math.min(resumeTime, Math.max(0, audio.duration - 0.1));
    }

    updateProgress();
    if (playbackWanted) playCurrentTrack();
  }

  function playCurrentTrack() {
    var requestedTrackId = trackLoadId;
    var playAttempt = audio.play();
    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch(function (error) {
        if (isNavigating || requestedTrackId !== trackLoadId) return;
        setPlayButton(false);
        if (error && error.name === 'NotAllowedError') {
          setStatus('Tap play to resume this track.');
          playbackWanted = true;
        } else {
          setStatus('Could not start this track. Try again.');
          playbackWanted = false;
        }
        saveState();
      });
    }
  }

  function loadTrack(index, autoplay) {
    var initialLoad = autoplay === null;
    trackLoadId++;
    currentIndex = (index + songs.length) % songs.length;
    audio.pause();
    audio.src = songs[currentIndex].src;
    title.textContent = songs[currentIndex].title;
    progress.value = '0';
    progress.disabled = true;
    elapsed.textContent = '0:00';
    duration.textContent = '0:00';
    setPlayButton(false);
    setStatus('');
    metadataLoaded = false;
    audio.load();

    if (!initialLoad) {
      playbackWanted = autoplay;
      resumeTime = 0;
      lastPersistedTime = 0;
      restorePending = false;
      saveState();
    }

    if (autoplay === true) playCurrentTrack();
  }

  audio.addEventListener('loadedmetadata', function () {
    metadataLoaded = true;
    progress.disabled = false;
    updateProgress();
    resumeWhenReady();
  });
  audio.addEventListener('durationchange', updateProgress);
  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('play', function () {
    playbackWanted = true;
    setPlayButton(true);
    setStatus('');
    saveState();
  });
  audio.addEventListener('pause', function () {
    setPlayButton(false);
  });
  audio.addEventListener('ended', function () {
    loadTrack(currentIndex + 1, true);
  });
  audio.addEventListener('error', function () {
    playbackWanted = false;
    restorePending = false;
    setPlayButton(false);
    setStatus('Could not load this track. Check your internet connection.');
    saveState();
  });

  window.addEventListener('load', function () {
    pageLoaded = true;
    resumeWhenReady();
  });
  function saveBeforeLeave() {
    isNavigating = true;
    saveState();
  }
  window.addEventListener('pagehide', saveBeforeLeave);
  window.addEventListener('beforeunload', saveBeforeLeave);

  previousButton.addEventListener('click', function () {
    loadTrack(currentIndex - 1, true);
  });
  playButton.addEventListener('click', function () {
    if (audio.paused) {
      playbackWanted = true;
      saveState();
      playCurrentTrack();
    } else {
      playbackWanted = false;
      audio.pause();
      saveState();
    }
  });
  nextButton.addEventListener('click', function () {
    loadTrack(currentIndex + 1, true);
  });
  progress.addEventListener('input', function () {
    if (audio.duration > 0) {
      audio.currentTime = audio.duration * Number(progress.value) / 100;
      resumeTime = audio.currentTime;
      saveState();
    }
  });

  loadTrack(currentIndex, null);
})();
