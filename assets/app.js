const $ = (selector) => document.querySelector(selector);
// Live Server commonly opens a numeric loopback address. Use one consistent
// development hostname; YouTube may apply different embed restrictions to IPs.
if (['127.0.0.1', '[::1]'].includes(location.hostname)) {
  const localURL = new URL(location.href);
  localURL.hostname = 'localhost';
  location.replace(localURL.href);
}
const dialog = $('#player');
let previousFocus;
let youtubePlayer;
let apiPromise;
let playbackTimer;
let playbackSession = 0;
const status = $('#player-status');
function showPlayerStatus(message = '') { status.textContent = message; status.hidden = !message; }
function loadPlayerAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!apiPromise) apiPromise = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error('YouTube API timeout')), 12000);
    window.onYouTubeIframeAPIReady = () => { clearTimeout(timeout); resolve(window.YT); };
    const script = document.createElement('script'); script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = () => { clearTimeout(timeout); reject(Error('YouTube API unavailable')); };
    document.head.append(script);
  }).catch(error => { apiPromise = undefined; throw error; });
  return apiPromise;
}
function playbackError(code) {
  const messages = {
    2: '영상 주소를 확인할 수 없습니다.',
    5: '브라우저에서 영상을 재생하지 못했습니다.',
    100: '영상이 삭제되었거나 비공개로 전환되었습니다.',
    101: '이 영상은 외부 사이트에서의 재생이 제한되어 있습니다.',
    150: '이 영상은 외부 사이트에서의 재생이 제한되어 있습니다.',
    153: '사이트 출처 정보를 확인하지 못했습니다. 브라우저의 추적 방지 또는 확장 프로그램 설정을 확인해 주세요.'
  };
  showPlayerStatus(`${messages[code] || '영상을 재생하지 못했습니다.'} YouTube에서 직접 볼 수 있습니다. (오류 ${code})`);
}
$('#year').textContent = new Date().getFullYear();
function closePlayer() { dialog.close(); }
$('#close-player').addEventListener('click', closePlayer);
dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closePlayer(); } });
dialog.addEventListener('close', () => {
  playbackSession++; clearTimeout(playbackTimer); youtubePlayer?.destroy(); youtubePlayer = undefined;
  $('#player-frame').replaceChildren(); showPlayerStatus(); document.body.classList.remove('modal-open'); previousFocus?.focus();
});
function openPlayer(video, button) {
  previousFocus = button;
  $('#player-title').textContent = video.title;
  $('#youtube-link').href = `https://www.youtube.com/watch?v=${video.id}`;
  const frame = document.createElement('iframe');
  const session = ++playbackSession;
  const params = new URLSearchParams({ autoplay: '1', rel: '0', playsinline: '1', enablejsapi: '1', origin: location.origin });
  frame.id = 'youtube-embed'; frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.src = `https://www.youtube-nocookie.com/embed/${video.id}?${params}`;
  frame.title = video.title; frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; frame.allowFullscreen = true;
  $('#player-frame').replaceChildren(frame); dialog.showModal(); document.body.classList.add('modal-open');
  showPlayerStatus();
  playbackTimer = setTimeout(() => {
    if (session === playbackSession && dialog.open) showPlayerStatus('영상 로딩이 지연되고 있습니다. 재생 버튼을 누르거나 YouTube에서 직접 봐 주세요.');
  }, 15000);
  loadPlayerAPI().then(YT => {
    if (session !== playbackSession || !dialog.open) return;
    youtubePlayer = new YT.Player(frame, { events: {
      onError: event => { if (session === playbackSession) { clearTimeout(playbackTimer); playbackError(event.data); } },
      onStateChange: event => { if (session === playbackSession && event.data === YT.PlayerState.PLAYING) { clearTimeout(playbackTimer); showPlayerStatus(); } },
      onAutoplayBlocked: () => { if (session === playbackSession) { clearTimeout(playbackTimer); showPlayerStatus('자동 재생이 차단되었습니다. 영상의 재생 버튼을 눌러 주세요.'); } }
    } });
  }).catch(() => {
    if (session === playbackSession && dialog.open) { clearTimeout(playbackTimer); showPlayerStatus('재생 상태를 확인할 수 없습니다. 영상의 재생 버튼을 누르거나 YouTube에서 직접 봐 주세요.'); }
  });
}
async function loadFilms() {
  try {
    const response = await fetch('assets/data/videos.json'); if (!response.ok) throw Error('videos');
    const data = await response.json(); if (!data.videos.length) throw Error('empty');
    $('#films').replaceChildren(); $('#film-count').textContent = String(data.videos.length).padStart(2, '0');
    data.videos.forEach((video, i) => {
      if (!/^[\w-]{11}$/.test(video.id)) return;
      const article = document.createElement('article'); article.className = 'film';
      const button = document.createElement('button'); button.setAttribute('aria-label', `${video.title} 재생`);
      const imageBox = document.createElement('div'); imageBox.className = 'film-image';
      const image = document.createElement('img'); image.src = video.thumbnail; image.alt = video.title; image.loading = i ? 'lazy' : 'eager';
      image.addEventListener('error', () => { image.src = `https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`; }, { once: true });
      const play = document.createElement('div'); play.className = 'play'; play.innerHTML = '<span aria-hidden="true">▶</span>';
      imageBox.append(image, play);
      const meta = document.createElement('div'); meta.className = 'film-meta';
      const number = document.createElement('span'); number.className = 'film-number'; number.textContent = String(i + 1).padStart(2, '0');
      const title = document.createElement('h3'); title.textContent = video.title;
      const arrow = document.createElement('span'); arrow.className = 'film-arrow'; arrow.textContent = '↗';
      meta.append(number, title, arrow); button.append(imageBox, meta); button.addEventListener('click', () => openPlayer(video, button));
      const category = document.createElement('p'); category.className = 'film-category'; category.textContent = 'FILM / YUVIN LIM';
      article.append(button, category); $('#films').append(article);
    });
  } catch { $('#films').innerHTML = '<p>영상 목록을 불러오지 못했습니다. <a href="https://www.youtube.com/@Imyourglow/videos">YouTube에서 전체 영상 보기 ↗</a></p>'; }
}
async function loadPhotos() {
  try {
    const response = await fetch('assets/data/photos.json'); if (!response.ok) return;
    const photos = await response.json();
    photos.forEach(photo => {
      if (!/^assets\/photos\/[^?#]+\.(jpe?g|png|webp|avif)$/i.test(photo.src) || photo.src.includes('..')) return;
      const figure = document.createElement('figure'); const image = document.createElement('img');
      image.src = photo.src; image.alt = photo.alt || photo.caption || '임유빈의 사진'; image.loading = 'lazy';
      const caption = document.createElement('figcaption'); caption.textContent = photo.caption || ''; figure.append(image, caption); $('#photos').append(figure);
    });
    $('#photo-empty').hidden = $('#photos').children.length > 0;
    if ($('#photo-empty').hidden) $('#photo-empty').style.display = 'none';
  } catch { /* 사진이 없으면 준비 중 공간을 유지합니다. */ }
}
document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => {
  $('#films').classList.toggle('index', button.dataset.view === 'list');
  document.querySelectorAll('[data-view]').forEach(item => { const active = item === button; item.classList.toggle('selected', active); item.setAttribute('aria-pressed', active); });
}));
async function loadHistory(column) {
  const list = column.querySelector('.history-list');
  const message = column.querySelector('.history-status');
  try {
    const response = await fetch(column.dataset.history, { cache: 'no-cache' });
    if (!response.ok) throw Error('History unavailable');
    const lines = (await response.text()).split(/\r?\n/)
      .map(line => line.trim()).filter(line => line && !line.startsWith('#'));
    const entries = lines.map(line => {
      const item = document.createElement('li');
      item.textContent = line;
      return item;
    });
    list.replaceChildren(...entries);
    message.textContent = '아직 등록된 내역이 없습니다.';
    message.hidden = entries.length > 0;
  } catch {
    message.textContent = '내역을 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';
    message.hidden = false;
  }
}
loadFilms(); loadPhotos();
document.querySelectorAll('[data-history]').forEach(loadHistory);
