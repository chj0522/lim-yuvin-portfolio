"""Refresh public YouTube metadata and the local photograph index."""
import json
import os
import re
from pathlib import Path

import yt_dlp

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'assets' / 'data'
DATA.mkdir(parents=True, exist_ok=True)


def sync_videos():
    with yt_dlp.YoutubeDL({'extract_flat': True, 'skip_download': True, 'quiet': True}) as ydl:
        channel = ydl.extract_info('https://www.youtube.com/@Imyourglow/videos', download=False)
    videos = []
    for entry in channel.get('entries', []):
        if entry and re.fullmatch(r'[\w-]{11}', entry.get('id', '')):
            videos.append({'id': entry['id'], 'title': entry['title'],
                           'thumbnail': f"https://i.ytimg.com/vi/{entry['id']}/maxresdefault.jpg"})
    if not videos:
        raise RuntimeError('No videos returned; preserving the existing collection.')
    (DATA / 'videos.json').write_text(json.dumps({'channelId': channel.get('channel_id'), 'videos': videos}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Synced {len(videos)} videos')


def sync_photos():
    index = DATA / 'photos.json'
    existing = {p['src']: p for p in json.loads(index.read_text(encoding='utf-8'))} if index.exists() else {}
    photos = []
    for path in sorted((ROOT / 'assets' / 'photos').rglob('*')):
        if path.is_file() and path.suffix.lower() in {'.jpg', '.jpeg', '.png', '.webp', '.avif'}:
            src = path.relative_to(ROOT).as_posix()
            photos.append(existing.get(src, {'src': src, 'alt': path.stem.replace('-', ' '), 'caption': ''}))
    index.write_text(json.dumps(photos, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Indexed {len(photos)} photos')


if __name__ == '__main__':
    sync_photos()
    if os.environ.get('PHOTOS_ONLY') != '1':
        sync_videos()
