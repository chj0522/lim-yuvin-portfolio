# LIM YUVIN — Films & Photographs

**[포트폴리오 사이트 바로가기 →](https://chj0522.github.io/lim-yuvin-portfolio/)**

임유빈의 영상과 사진을 소개하는 정적 HTML 포트폴리오입니다. YouTube 공개 영상 목록을 자동 수집하고 개인 사진을 갤러리로 보여줍니다.

- **YouTube:** [@Imyourglow](https://www.youtube.com/@Imyourglow/videos)
- **Instagram:** [@yuvin_lim](https://www.instagram.com/yuvin_lim/)
- **협업 제안:** [yuvin02@naver.com](mailto:yuvin02@naver.com)

## 주요 기능

- HTML 기반 페이지 구조, 별도 CSS·JavaScript 파일
- YouTube 영상 목록 자동 수집, Grid / Index 보기 전환
- 영상 재생 창과 재생 오류·자동 재생 차단 안내
- 개인 사진 갤러리
- 모바일 화면, 키보드 조작, 모션 감소 설정 지원
- GitHub Actions 및 GitHub Pages를 통한 정적 배포

영상 원본은 다운로드하지 않습니다. 별도 백엔드나 데이터베이스는 필요하지 않으며, 영상 재생과 외부 폰트에는 인터넷 연결이 필요합니다.

## 파일 구조

```text
index.html                    페이지 기본 틀·소개·연락처
assets/
  style.css                   디자인·반응형 스타일
  app.js                      목록 표시·영상 재생·보기 전환
  data/
    videos.json               수집한 영상 목록
    photos.json               사진 경로·대체 텍스트·설명
  photos/                     공개 갤러리 사진
scripts/
  sync_content.py             영상 수집·사진 목록 생성
requirements.txt              Python 의존성
.github/workflows/deploy.yml   수집 및 배포 워크플로
```

## 영상 자동 수집

`main` 브랜치에 push하거나 배포 워크플로를 수동 실행하면 `yt-dlp`가 채널의 영상 탭에서 공개 영상의 ID·제목·썸네일 주소를 수집합니다. 방문자의 브라우저는 생성된 JSON을 읽고 YouTube 임베드를 표시합니다.

로컬 목록 갱신에는 Python 3.12 환경을 사용합니다.

```powershell
python -m pip install -r requirements.txt
python scripts/sync_content.py
```

이 명령은 영상과 사진 목록을 모두 갱신합니다. Actions에서 생성한 목록은 배포 파일에 포함되며 저장소에 자동 커밋되지 않습니다. 정기 실행은 설정되어 있지 않습니다. 수집 실패 시 배포가 실패하고 이전에 성공한 사이트는 유지됩니다.

## 사진 추가

1. `assets/photos/`에 JPG, JPEG, PNG, WebP 또는 AVIF 파일을 추가합니다.
2. `01-travel.jpg`, `02-daily.webp`처럼 파일명으로 순서를 정합니다.
3. 위의 Python 의존성 설치 후, 로컬 테스트용 사진 목록을 생성합니다.

```powershell
$env:PHOTOS_ONLY = '1'
python scripts/sync_content.py
Remove-Item Env:PHOTOS_ONLY
```

`PHOTOS_ONLY`는 YouTube 수집을 건너뛰고 사진 목록만 갱신합니다. 생성된 `assets/data/photos.json`에서 설명을 편집합니다.

```json
[
  {
    "src": "assets/photos/01-travel.jpg",
    "alt": "여행 중 기록한 거리 풍경",
    "caption": "Travel journal"
  }
]
```

`alt`는 대체 텍스트, `caption`은 화면에 표시할 설명입니다. 같은 경로의 사진 설명은 다음 갱신에도 유지되며, 파일 삭제 시 목록에서도 제거됩니다. 사진과 수정한 JSON을 함께 커밋하세요.

이 공간은 공개 갤러리입니다. 사진은 저장소에서 관리하며 방문자용 업로드나 비공개 저장 기능은 없습니다.

## 수상 및 경력 작성

**03 — BEHIND THE LENS**의 수상·경력 두 칸은 아래 TXT 파일에서 관리합니다. 넓은 화면에서는 나란히, 모바일에서는 세로로 표시됩니다.

- `assets/data/awards.txt`: 수상 내역
- `assets/data/career.txt`: 경력 내역

각 파일에 한 줄당 내역 하나를 작성하고 **UTF-8**로 저장하세요. 연도·기간을 포함해 자유롭게 작성할 수 있으며 파일에 적은 순서대로 표시됩니다. 빈 줄과 `#`으로 시작하는 안내 줄은 표시하지 않습니다. 등록한 내역이 없으면 안내 문구가 나타납니다.

TXT 파일을 수정한 뒤 배포하면 화면에 반영됩니다. 사진·영상 목록 갱신 스크립트를 실행할 필요는 없습니다.

배포 시 `scripts/build_site.py`가 TXT 내역을 HTML에도 포함하므로 JavaScript가 실행되기 전에도 표시됩니다. CSS·JavaScript 주소에는 파일 내용에 따른 버전이 붙어 이전 파일이 캐시에 남는 문제를 줄입니다. 배포 직후 이전 화면이 보이면 강력 새로고침(`Ctrl+Shift+R`)으로 최신 HTML을 받아 주세요.

## 수정 및 배포

사이트는 [GitHub Pages](https://chj0522.github.io/lim-yuvin-portfolio/)에서 정적으로 서비스합니다. 위의 바로가기 링크로 접속할 수 있습니다.

1. 작업 브랜치에서 수정합니다. 소개·연락처는 `index.html`, 디자인은 `assets/style.css`, 동작은 `assets/app.js`에서 관리합니다.
2. 변경 사항을 확인한 뒤 커밋하고 작업 브랜치를 push합니다.
3. `main`을 대상으로 PR을 작성하고 검토 후 merge합니다.
4. Actions의 **Sync content and deploy GitHub Pages** 성공 여부를 확인합니다.
5. 실제 사이트에서 변경 사항을 확인합니다.

코드 수정 없이 목록을 갱신하려면 **Actions → Sync content and deploy GitHub Pages → Run workflow**에서 `main`을 선택합니다.

새 저장소로 옮길 때는 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 설정합니다. 배포에는 `index.html`과 `assets/`가 포함됩니다.

## 영상 재생 문제

플레이어는 실제 접속 주소를 `origin`으로 전달하고 `strict-origin-when-cross-origin` 정책으로 출처 정보를 보냅니다. 재생 실패 시 안내와 YouTube 바로 보기 링크를 제공합니다.

| 증상 / 오류 | 확인할 내용 |
| --- | --- |
| 자동 재생 차단 | 영상 안의 재생 버튼을 누릅니다. |
| 100 | 삭제 또는 비공개 전환 여부를 확인합니다. |
| 101 / 150 | 외부 사이트 재생 제한 여부를 확인하고 YouTube 바로 보기를 이용합니다. |
| 153 | 출처 정보 누락 여부와 브라우저 추적 방지·확장 프로그램 설정을 확인합니다. |
| 로딩 지연 | 네트워크 상태를 확인하고 YouTube에서 직접 재생해 봅니다. |

영상별 권한, 지역 제한, 브라우저·네트워크 차단은 사이트 코드로 해제할 수 없습니다.

## 참고

### Google 검색 등록

페이지 제목·설명, canonical URL, 검색 허용 메타 태그, Open Graph 정보, 인물 프로필 구조화 데이터를 설정했습니다. 사이트맵은 [sitemap.xml](https://chj0522.github.io/lim-yuvin-portfolio/sitemap.xml)입니다. 설정과 사이트맵 제출만으로 검색 노출이나 순위가 보장되지는 않습니다.

1. [Google Search Console](https://search.google.com/search-console/welcome)에서 **URL 접두어** 속성으로 `https://chj0522.github.io/lim-yuvin-portfolio/`를 추가합니다.
2. **HTML 파일** 방식의 인증 파일 `google699f1f73c15e9ad6.html`을 배포에 포함했습니다. 배포 후 Search Console에서 **확인**을 누릅니다. 소유권 유지를 위해 인증 파일은 삭제하지 않습니다.
3. **Sitemaps**에 `sitemap.xml`을 제출합니다.
4. **URL 검사**에서 사이트 주소를 검사하고 **색인 생성 요청**을 선택합니다.

이 저장소의 `robots.txt`는 프로젝트 경로에 배포됩니다. Google이 읽는 위치는 호스트 루트인 `https://chj0522.github.io/robots.txt`이므로 프로젝트 파일만으로 크롤링 정책을 제어할 수 없습니다. 호스트 루트는 별도로 관리해야 하며, 이 사이트맵은 Search Console에서 직접 제출하세요. Search Console 소유권 확인 및 색인 요청은 별도 계정 작업입니다.

[Salomon Ligthelm](https://ligthelm.work/)의 영상 중심 구성과 절제된 내비게이션을 참고하여 별도 디자인으로 제작했습니다.

- [YouTube 임베드 안내](https://support.google.com/youtube/answer/171780)
- [YouTube Player API](https://developers.google.com/youtube/iframe_api_reference)
- [GitHub Pages 소개](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
