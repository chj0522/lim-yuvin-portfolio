# LIM YUVIN — Portfolio

임유빈의 정적 HTML 포트폴리오. 채널의 공개 영상 메타데이터와 YouTube 썸네일을 사용하며, 영상 원본을 다운로드하지 않습니다.

## 미리보기

```powershell
python -m http.server 8000
```

브라우저에서 http://localhost:8000 에 접속하세요. HTML 파일을 직접 더블 클릭하면 JSON을 읽을 수 없으므로 로컬 서버를 사용합니다.

## GitHub Pages 배포

1. GitHub에서 공개 저장소 `lim-yuvin-portfolio`를 만듭니다.
2. 이 폴더의 파일을 `.github/workflows/deploy.yml`까지 포함하여 `main` 브랜치에 업로드합니다.
3. 저장소 Settings → Pages → Build and deployment → Source를 **GitHub Actions**로 선택합니다.
4. Actions에서 **Sync content and deploy GitHub Pages**를 실행합니다.
5. 배포 후 주소는 `https://계정명.github.io/lim-yuvin-portfolio/`입니다.

영상은 push 또는 Actions 수동 실행 시 새로 수집합니다. 정기 실행은 설정되어 있지 않습니다. 수집 실패 시 배포가 실패하며, 이전에 성공한 사이트는 유지됩니다.

## 사진 관리

`assets/photos/`에 사진을 추가하고 push하면 갤러리에 반영됩니다. 사진 제목과 설명은 `assets/data/photos.json`에서 편집합니다. 공개 사진 갤러리이며 로그인이나 비공개 파일 저장 기능은 없습니다.

## 콘텐츠 수동 갱신

```powershell
python -m pip install -r requirements.txt
python scripts/sync_content.py
```

레이아웃은 `assets/style.css`, 소개 문구와 이름은 `index.html`에서 수정합니다. 모바일, 키보드 조작, 모션 감소 설정을 지원합니다.

디자인 참고: https://ligthelm.work/ — 영상 중심 구성과 절제된 내비게이션을 참고하여 별도 디자인으로 제작했습니다.
