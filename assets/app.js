const $ = (selector) => document.querySelector(selector);
const dialog = $('#player');
let previousFocus;
$('#year').textContent = new Date().getFullYear();
function closePlayer() { dialog.close(); }
$('#close-player').addEventListener('click', closePlayer);
dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closePlayer(); } });
dialog.addEventListener('close', () => { $('#player-frame').replaceChildren(); document.body.classList.remove('modal-open'); previousFocus?.focus(); });
function openPlayer(video, button) {
  previousFocus = button;
  $('#player-title').textContent = video.title;
  $('#youtube-link').href = `https://www.youtube.com/watch?v=${video.id}`;
  const frame = document.createElement('iframe');
  frame.src = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`;
  frame.title = video.title; frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; frame.allowFullscreen = true;
  $('#player-frame').replaceChildren(frame); dialog.showModal(); document.body.classList.add('modal-open');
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
loadFilms(); loadPhotos();
