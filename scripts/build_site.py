"""Assemble static Pages files, including history HTML and versioned assets."""
import hashlib
import html
from pathlib import Path
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]


def build_site(destination):
    destination = Path(destination)
    destination.mkdir(parents=True, exist_ok=True)
    shutil.copytree(ROOT / 'assets', destination / 'assets', dirs_exist_ok=True)
    for filename in ('sitemap.xml', 'robots.txt', 'google699f1f73c15e9ad6.html'):
        shutil.copy2(ROOT / filename, destination / filename)
    page = (ROOT / 'index.html').read_text(encoding='utf-8')

    # Include entries before JavaScript runs, even if scripts are blocked/cached.
    for name in ('awards', 'career'):
        text = (ROOT / 'assets' / 'data' / f'{name}.txt').read_text(encoding='utf-8-sig')
        lines = [line.strip() for line in text.splitlines()
                 if line.strip() and not line.strip().startswith('#')]
        items = ''.join(f'<li>{html.escape(line)}</li>' for line in lines)
        pattern = rf'(<section\b[^>]*data-history="assets/data/{name}\.txt"[^>]*>)(.*?)(</section>)'

        def render(match):
            content = re.sub(r'(<ul class="history-list">).*?(</ul>)',
                             lambda m: m[1] + items + m[2], match[2], flags=re.S)
            content = re.sub(r'<p class="history-status"[^>]*>.*?</p>',
                             '<p class="history-status" role="status"'
                             + (' hidden' if lines else '')
                             + '>아직 등록된 내역이 없습니다.</p>', content, flags=re.S)
            return match[1] + content + match[3]

        page, count = re.subn(pattern, render, page, flags=re.S)
        if count != 1:
            raise ValueError(f'Expected one {name} section, found {count}')

    for asset in ('assets/style.css', 'assets/app.js'):
        version = hashlib.sha256((ROOT / asset).read_bytes()).hexdigest()[:12]
        page = page.replace(f'"{asset}"', f'"{asset}?v={version}"')
    (destination / 'index.html').write_text(page, encoding='utf-8')
    (destination / '.nojekyll').touch()


if __name__ == '__main__':
    build_site(ROOT / '_site')
