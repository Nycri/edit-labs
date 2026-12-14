(() => {
  'use strict';

  const preview = document.querySelector('#shot-image');
  const shots = document.querySelectorAll('.shot-picker button');
  for (const button of shots) {
    button.addEventListener('click', () => {
      const frame = button.querySelector('img');
      preview.src = frame.src;
      preview.alt = frame.dataset.description;
      for (const shot of shots) shot.setAttribute('aria-pressed', String(shot === button));
    });
  }

  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#nav-links');
  const mobileLayout = window.matchMedia('(max-width: 1120px)');

  function setMenu(open, restoreFocus = false) {
    if (!menuToggle) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if (restoreFocus) menuToggle.focus();
  }

  menuToggle?.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
  });

  nav?.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || !mobileLayout.matches) return;

    setMenu(false);
    const id = link.hash?.slice(1);
    const destination = id ? document.getElementById(id) : null;
    if (destination) {
      destination.tabIndex = -1;
      destination.focus({ preventScroll: true });
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && menuToggle?.getAttribute('aria-expanded') === 'true') {
      setMenu(false, true);
    }
  });

  document.addEventListener('click', (event) => {
    if (menuToggle?.getAttribute('aria-expanded') === 'true' && header && !header.contains(event.target)) {
      setMenu(false);
    }
  });

  mobileLayout.addEventListener('change', () => setMenu(false));

  const progress = document.querySelector('.scroll-progress');
  const locations = [...(nav?.querySelectorAll('a:not(.button)') || [])]
    .map((link) => ({
      link,
      section: document.getElementById(link.hash.slice(1))
    }))
    .filter((item) => item.section);

  let scrollFrame = 0;

  function updateScrollState() {
    scrollFrame = 0;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const fraction = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
    if (progress) progress.style.transform = 'scaleX(' + fraction + ')';

    const readingLine = (header?.offsetHeight || 76) + 40;
    let active = locations[0];
    for (const loc of locations) {
      if (loc.section.getBoundingClientRect().top <= readingLine) active = loc;
    }

    for (const loc of locations) {
      if (loc === active) loc.link.setAttribute('aria-current', 'location');
      else loc.link.removeAttribute('aria-current');
    }
  }

  function queueScrollUpdate() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollState);
  }

  window.addEventListener('scroll', queueScrollUpdate, { passive: true });
  window.addEventListener('resize', queueScrollUpdate);
  window.addEventListener('load', queueScrollUpdate);
  updateScrollState();

  /* English Subtitles Controller (WebVTT on HTTP/HTTPS, VTTCue fallback on file://) */
  const video = document.getElementById('lesson-video');
  const ccToggle = document.getElementById('cc-toggle');
  const trackEl = document.getElementById('lesson-subtitles');

  const status = document.querySelector('#playback-status');
  let localVideo;
  let request = 0;

  async function playMoment(time) {
    const token = ++request;
    video.scrollIntoView({ block: 'center' });
    video.focus({ preventScroll: true });
    status.textContent = '';
    try {
      // A basic static server may ignore byte ranges. Cache one seekable copy
      // only when the requested time cannot be reached by the player.
      if (time && video.readyState && location.protocol !== 'file:' &&
          (!video.seekable.length || video.seekable.end(video.seekable.length - 1) < time)
          && !video.src.startsWith('blob:')) {
        video.pause();
        status.textContent = 'Loading the video…';
        localVideo ??= fetch(video.currentSrc, { cache: 'no-store', signal: AbortSignal.timeout(60000) }).then(response => {
          if (!response.ok) throw new Error('Video unavailable');
          return response.blob();
        });
        const file = await localVideo;
        if (token !== request) return;
        video.src = URL.createObjectURL(file);
      }
      status.textContent = '';
      video.currentTime = time ? time + 0.05 : 0;
      await video.play();
    } catch {
      if (token !== request) return;
      localVideo = null;
      status.textContent = 'Press play to continue or choose a time on the playback bar.';
    }
  }
  document.querySelectorAll('[data-time]').forEach(button => {
    button.addEventListener('click', () => playMoment(Number(button.dataset.time)));
  });
  const EN_CUES = [
    [0.0, 5.8, 'Hello, everyone! Today, I will demonstrate how to edit videos using CapCut Desktop.'],
    [5.8, 10.0, 'First, open the application and create a new project.'],
    [10.0, 17.5, 'The editing workspace contains the media library, preview window, timeline, and editing panel.'],
    [17.5, 25.0, 'Click Import to select the videos and images that you want to use in your project.'],
    [25.0, 31.5, 'Add the video to the main timeline by clicking the plus button.'],
    [31.5, 38.0, 'To shorten the video, select the clip and drag its edge inward.'],
    [38.0, 44.5, 'To divide a video, position the playhead at your desired location and click Split.'],
    [44.5, 51.0, 'You can then remove unwanted portions without affecting the original media file.'],
    [51.0, 55.5, 'The Speed tool allows us to change the playback speed.'],
    [55.5, 59.0, 'Here, we increase it to 1.25 times.'],
    [59.0, 63.0, 'Auto Reframe is also available as a premium feature.'],
    [63.0, 68.5, 'Next, add an image to create another scene.'],
    [68.5, 75.0, 'Open the Transitions section and choose a transition to create a smoother change between the clips.'],
    [75.0, 80.0, 'For this example, we use the Black Fade transition.'],
    [80.0, 86.0, 'We can also adjust its duration to make the transition longer or shorter.'],
    [86.0, 91.5, 'Filters help improve or change the appearance of a video.'],
    [91.5, 98.0, 'Here, we apply the Film Strip filter and adjust its intensity to achieve the desired appearance.'],
    [98.0, 102.0, 'Video effects make our project more creative.'],
    [102.0, 108.0, 'The Color Focus effect keeps the center colorful while changing the surrounding area.'],
    [108.0, 112.0, 'We can also add and resize stickers.'],
    [112.0, 117.5, 'To insert a title, open the Text section and add a default text element.'],
    [117.5, 122.0, 'Enter your desired text and customize its appearance.'],
    [122.0, 127.0, 'In this example, we use the title "Look closer."'],
    [127.0, 132.5, 'Next, we add a speech recording to the audio track.'],
    [132.5, 139.0, 'CapCut can generate automatic captions, although this feature requires a Pro subscription in this version.'],
    [139.0, 143.5, 'The Voice Changer allows us to modify recorded speech.'],
    [143.5, 148.0, 'Here, we select the Studio Mic voice filter to change the sound.'],
    [148.0, 155.0, 'As an alternative to automatic captions, we can import an SRT subtitle file.'],
    [155.0, 164.0, 'After adding the subtitles, we can customize their appearance using white text and a dark outline for better readability.'],
    [164.0, 169.5, 'Background music helps establish the mood of a video.'],
    [169.5, 178.0, 'Add the music to a separate audio track and lower its volume so that the narration remains clear and understandable.'],
    [178.0, 185.0, 'We can also add sound effects to emphasize specific moments and make the video more engaging.'],
    [185.0, 189.5, 'Before exporting, preview the entire project.'],
    [189.5, 197.0, 'Check the transitions, text, subtitles, visual effects, and audio to make sure everything works together properly.'],
    [197.0, 201.0, 'Once satisfied, click Export.'],
    [201.0, 210.0, 'For this project, we use 1080p resolution, the recommended bitrate, H.264 encoding, MP4 format, and 30 frames per second.'],
    [210.0, 215.5, 'Aside from traditional editing tools, CapCut also provides AI-powered features.'],
    [215.5, 221.0, 'Text-to-Video allows us to generate video content by entering a written description.'],
    [221.0, 225.5, 'Check the required credits before clicking Generate.'],
    [225.5, 229.5, 'Once the process is complete, preview the generated video.'],
    [229.5, 234.0, 'The result can also be downloaded and used in other projects.'],
    [234.0, 237.5, 'Finally, add the generated clip to the timeline.'],
    [237.5, 240.0, "That's all for our CapCut tutorial. Thank you!"]
  ];

  if (video && ccToggle) {
    let activeTrack = null;
    let fallbackLoaded = false;

    function syncButton() {
      const showing = activeTrack?.mode === 'showing';
      ccToggle.setAttribute('aria-pressed', String(showing));
      ccToggle.textContent = showing ? 'CC: ON' : 'CC: OFF';
    }

    function initFallbackTrack() {
      if (fallbackLoaded || typeof VTTCue === 'undefined') return;
      fallbackLoaded = true;
      if (trackEl && trackEl.parentNode === video) trackEl.remove();
      const t = video.addTextTrack('subtitles', 'English', 'en');
      for (const [start, end, text] of EN_CUES) {
        t.addCue(new VTTCue(start, end, text));
      }
      t.mode = 'hidden';
      activeTrack = t;
      syncButton();
    }

    if (window.location.protocol === 'file:') {
      initFallbackTrack();
    } else if (trackEl) {
      trackEl.addEventListener('error', initFallbackTrack);
      activeTrack = trackEl.track || video.textTracks?.[0] || null;
      if (activeTrack) {
        activeTrack.mode = 'hidden';
        syncButton();
      }
    }

    video.textTracks?.addEventListener('change', () => {
      if (!activeTrack && video.textTracks.length) activeTrack = video.textTracks[0];
      syncButton();
    });

    ccToggle.addEventListener('click', () => {
      if (!activeTrack && video.textTracks?.length) activeTrack = video.textTracks[0];
      if (!activeTrack) initFallbackTrack();
      if (!activeTrack) return;
      activeTrack.mode = activeTrack.mode === 'showing' ? 'hidden' : 'showing';
      syncButton();
    });
  }
})();
