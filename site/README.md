# 알고리즘 스터디

`minggure/algorithm`의 문제 목록과 풀이를 표시하는 사이트입니다. 한국시간 날짜로 90일 코스의 오늘 문제를 고릅니다. 화면을 보고 있으면 8초마다 사이트 상태를 확인합니다.

## Cloudflare에 연결하기

1. Wrangler를 실행할 환경에서 `npx wrangler login`으로 Cloudflare에 로그인합니다.
2. `npx wrangler d1 create algorithm-study`로 풀이 조회 결과를 저장할 DB를 만듭니다. Wrangler가 출력하는 `d1_databases` 항목을 `wrangler.jsonc`에 추가하고 `binding`을 `STUDY_DB`로 지정합니다.
3. `npx wrangler d1 migrations apply algorithm-study --remote`를 실행하고 `npx wrangler deploy`로 배포합니다.
4. 랜덤 문자열을 만든 뒤 `npx wrangler secret put GITHUB_WEBHOOK_SECRET`에 입력합니다. GitHub 레포의 Settings → Webhooks에서 배포 주소의 `/webhooks/github` 경로를 등록합니다. Content type은 `application/json`, Secret은 같은 문자열, 이벤트는 push를 선택합니다.
5. Recent Deliveries의 ping이 204인지 확인합니다. 다음 실제 풀이 푸시로 출석 상태가 바뀌는지 확인합니다.

기존 레포가 데이터 원본입니다. DB의 한 행에는 GitHub에서 확인한 최신 스냅샷을 저장합니다. 웹훅이나 DB 없이 실행할 때는 화면 요청을 계기로 최대 60초 간격으로 GitHub를 다시 조회합니다. 인증된 GitHub API 요청이 필요할 때는 읽기 전용 `GITHUB_TOKEN`을 서버 비밀값으로 설정할 수 있습니다.

테스트는 `node --test`로 실행합니다.

배포 내용을 알리려면 `worker/patch-notes.js`의 목록 맨 위에 새 패치 ID, 날짜, 제목, 변경 사항을 추가합니다. 같은 날에 배포하더라도 새 ID를 사용하면 방문자에게 알림이 다시 표시됩니다.

## 자동 배포

`main`에 `site/` 아래 파일을 푸시하면 Cloudflare Workers Builds가 `npx wrangler deploy`로 자동 배포합니다. 풀이나 README 커밋은 빌드 감시 경로(`site/*`)에 해당하지 않아 배포를 실행하지 않습니다. DB 구조를 바꿀 때는 배포 전에 `npx wrangler d1 migrations apply algorithm-study-live --remote`를 먼저 실행합니다.
