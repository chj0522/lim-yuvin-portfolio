# LIM YUVIN — Portfolio

임유빈의 정적 HTML 포트폴리오. 채널의 공개 영상 메타데이터와 YouTube 썸네일을 사용하며, 영상 원본을 다운로드하지 않습니다.

## 미리보기

```powershell
python -m http.server 8000
```

브라우저에서 http://localhost:8000 에 접속하세요. HTML 파일을 직접 더블 클릭하면 JSON을 읽을 수 없으므로 로컬 서버를 사용합니다.

VS Code에서는 `index.html`을 우클릭 → **Open with Live Server**로 테스트할 수 있습니다. 숫자 IP 주소에서 일부 영상의 YouTube 오류 150이 관찰되어, `127.0.0.1` 또는 `[::1]`로 열면 같은 포트·경로의 `localhost`로 자동 이동합니다. 실제 접속한 주소를 YouTube 플레이어의 origin으로 사용하며, GitHub Pages 주소에서는 이동하지 않습니다.

## 정적 배포와 영상 재생

GitHub Pages에서 HTML·CSS·JavaScript·JSON 파일만으로 서비스합니다. 방문자가 localhost를 실행하거나 Python을 설치할 필요는 없습니다. 영상 자동 수집은 GitHub Actions에서 배포 전에 실행되고, 방문자의 브라우저는 만들어진 JSON 목록과 YouTube 임베드를 읽습니다.

`file://`로 HTML을 직접 열면 브라우저가 JSON 요청을 막거나 YouTube에 출처 정보를 보내지 못할 수 있습니다. 정적 배포는 HTTPS 호스팅을 뜻하며, HTML 더블 클릭 실행과 다릅니다.

플레이어는 `strict-origin-when-cross-origin` 정책으로 실제 사이트의 출처를 보내며 현재 접속 주소를 `origin`으로 전달합니다. 오류 153은 출처 정보 누락, 101/150은 외부 재생 제한, 100은 삭제/비공개 영상에 해당합니다. 이 경우 안내와 YouTube 바로 보기 링크를 표시합니다. 자동 재생 차단 시 영상의 재생 버튼을 눌러 주세요. 브라우저 확장 프로그램·네트워크 차단·영상 소유자의 재생 제한은 사이트 코드로 해제할 수 없습니다.

참고: [YouTube 임베드 요구 사항](https://support.google.com/youtube/answer/171780), [YouTube Player API](https://developers.google.com/youtube/iframe_api_reference), [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).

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
