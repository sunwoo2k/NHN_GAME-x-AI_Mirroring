# 《미러링》 AI 구현 계획

## 구현 원칙

LLM은 AI-소피의 대사만 생성한다. Day 진행, 단서 획득, 추리 정답, 엔딩 조건은 React/TypeScript 게임 로직이 결정한다.

기억은 자유 입력이 아니다. 플레이어가 팀이 작성한 세 가지 선택지 중 하나를 고르면 프런트엔드는 선택 ID만 서버에 전달한다. 서버가 ID에 대응하는 원문과 허용된 왜곡 범위를 조회하므로, 브라우저가 핵심 기억을 임의로 바꿀 수 없다.

## 요청 흐름

1. `Day1DialogueScreen`에서 세 가지 기억 중 하나를 선택한다.
2. 기억 선택 직후 `ChatScreen`으로 이동한다.
3. `useSophieChat`이 최근 8개 대화와 게임 상태를 `/api/ai/chat`에 보낸다.
4. 서버가 Day별 컨텍스트와 선택 기억을 조회해 프롬프트를 조립한다.
5. OpenAI Responses API가 JSON Schema에 맞는 응답을 생성한다.
6. 서버가 반전 누설, 기억 핵심어 누락, 과도한 글리치, 모델 자체 정책 위반을 검사한다.
7. 검증을 통과한 대사만 화면에 표시한다. 실패하면 시나리오 작가가 확정한 고정 대사를 사용한다.

## 코드 책임

| 위치 | 책임 |
|---|---|
| `frontend/src/ai/` | API 요청·응답 타입, 클라이언트 검증, 네트워크 실패 폴백 |
| `frontend/src/hooks/useSophieChat.ts` | 메시지 상태, 로딩, 타임아웃, 최근 대화 제한 |
| `frontend/src/data/ai/day1.ts` | 플레이어에게 공개 가능한 Day 1 채팅 시작 문구 |
| `server/ai/contexts/` | Day별 공개 사실, 금지 사실, 민감 주제, 기억 원문 |
| `server/ai/buildPrompt.mjs` | 공통 인격과 Day별 상태 결합 |
| `server/ai/openai.mjs` | OpenAI Responses API 구조화 출력 호출 |
| `server/ai/validateModelOutput.mjs` | 기획서 제약의 결정론적 사후 검사 |
| `server/ai/fallback.mjs` | 실패 시 플레이를 막지 않는 고정 대사 |

## Day별 확장 순서

| Day | AI 역할 | 현재 상태 |
|---|---|---|
| Day 1 | 자유 대화, 선택 기억에 대한 제한적 긍정 왜곡 | 코드·자동 검증·지연 계측 완료, 실제 API 키 연결됨 |
| Day 2 | 달력·기억 불일치 질문 회피, 첫 균열 | 설정 초안만 있으며 비활성 (두 번째 기억 선택지 원문 확정 대기) |
| Day 3 | 첫 번째 기억 왜곡(`POST /api/ai/memory-distortion`) | 서버 구현·자동 검증·실제 API 호출 확인 완료 (아래 "남은 작업" 참고). 일반 자유 대화는 아직 비활성 |
| Day 4 | 증거 연결에 따른 불안·방어·글리치 강화, 두 번째 기억 왜곡 | 시나리오 확정 후 추가 |
| Day 5 | 병원서류 추궁과 최종 대면 | 필수 대사는 게임 스크립트로 고정하고 보조 반응만 LLM 적용 |

새 Day를 연결할 때는 `server/ai/contexts/dayN.mjs`를 만들고 `contexts/index.mjs`에 등록한다. 반전 공개 범위가 검수되기 전에는 `enabled: false`를 유지한다. `GET /api/ai/health`의 `implementedDays`는 `listEnabledDays()`로 이 등록 상태에서 직접 계산되므로, 두 값이 어긋날 수 없다.

## 지연 계측 (P0-1)

`chatService.mjs`는 요청마다 `requestId`(UUID)를 발급하고 `receivedAt`부터 `openaiRequestStartedAt` / `openaiHeadersReceivedAt`(= `fetch()` 응답 도착) / `openaiBodyReceivedAt` / `openaiParsedAt` / `outputValidatedAt`(또는 `fallbackBuiltAt`)까지의 고해상도 타임스탬프를 수집한다.

- 기본 로그는 명세서 9절 형식 그대로 요청당 한 줄만 남는다:
  `[AI] requestId=... interaction=chat day=1 model=... elapsedMs=... result=model`
  `[AI] requestId=... interaction=chat day=1 model=... elapsedMs=... result=fallback code=OPENAI_TIMEOUT status=none`
- `AI_DEBUG_TIMING=1`을 서버 환경변수로 켜면 같은 requestId로 연결되는 단계별 오프셋 로그(`[AI][timing] ...`)가 추가로 남는다. 이 값은 API 키·프롬프트·사용자 대화를 절대 포함하지 않는다.
- OpenAI 요청 제한시간은 `AI_OPENAI_TIMEOUT_MS`(기본 8000ms)로 조정 가능하다. 프런트 최종 제한시간(`frontend/src/hooks/useSophieChat.ts`의 `REQUEST_TIMEOUT_MS`, 10000ms)은 이보다 반드시 길게 유지해야 서버 폴백이 브라우저 취소보다 먼저 도착한다.
- `npm run bench:ai [횟수] [baseUrl]`로 실제 게임과 동일한 형태의 요청을 반복 실행해 p50/p95를 측정할 수 있다. 이 스크립트는 실제 OpenAI 사용량을 소모하므로 `npm test`에는 포함되지 않고 수동 실행 전용이다.
- `server/ai/tests/latencyLogging.test.mjs`는 `fetch`를 모두 모킹해 실제 네트워크 호출 없이 로그 형식·타임아웃 설정 반영·시크릿 미노출을 검증한다.

## 기억 왜곡 (`POST /api/ai/memory-distortion`, P2-1)

Day 1의 자유대화와는 완전히 분리된 프롬프트·스키마·검증·폴백 경로다.

- `server/ai/contexts/day3.mjs` + `server/ai/contexts/distortionContexts.mjs`: 자유대화용 Day 레지스트리(`contexts/index.mjs`)와 **일부러 분리된** 별도 레지스트리다. Day 3를 여기에 등록해도 `POST /api/ai/chat`이 Day 3을 허용하게 되지는 않는다 — 두 인터랙션은 서로 독립적으로 활성화된다.
- 왜곡 대상 기억은 Day 1에서 이미 선택한 그 기억이다(현재 Day 2 두 번째 기억 선택지 원문이 없으므로, 아직 두 번째 기억을 왜곡할 방법이 없다). `server/ai/contexts/day1.mjs`의 각 기억에 `allowedDistortionTargetIds`/`fallbackDistortions`(§7.3 형태)를 추가했고, 값은 기존에 이미 작성돼 있던 `fallbackDistortion` 문구를 그대로 재사용했다 — 새로 창작하지 않았다.
- `server/ai/buildPrompt.mjs`의 `buildDistortionPrompt()`는 플레이어 메시지가 없는 상황(소피가 먼저 기억을 꺼내는 연출)에 맞춰 별도로 구성된다.
- `server/ai/responseSchema.mjs`의 `SOPHIE_DISTORTION_RESPONSE_SCHEMA`는 `intent`를 `distort_memory`로 고정한 별도 스키마다.
- 실패·타임아웃 시 해당 기억·타깃에 등록된 고정 왜곡 대사로 폴백한다 (`server/ai/distortionService.mjs`).
- `server/ai/tests/memoryDistortion.test.mjs`가 요청 검증·정상 응답·보호 핵심어 누락 시 폴백을 실제 OpenAI 호출 없이 검증한다. 실제 API로 1회 수동 확인도 완료했다 (§ 검증 결과는 대화 로그 참고).

## 아직 남은 작업 (TODO)

- **Day 2 두 번째 기억 선택지**: 실제 3개 선택지 원문이 확정되지 않아 `server/ai/contexts/day2.mjs`는 `enabled: false`로 유지된다. 원문이 확정되면 Day 1과 동일한 구조(`memories`, `protectedKeywords`, `distortionInstruction`, `fallbackDistortion`, `allowedDistortionTargetIds`, `fallbackDistortions`)로 채운다.
- **Day 4 두 번째 기억 왜곡·`POST /api/ai/suspicion`(§8.3)**: 미구현. Day 4는 Day 2의 두 번째 기억이 필요해 Day 2 선택지가 확정되기 전까지는 만들 수 없다. suspicion(의심도 보조 판정)은 별도 설계·구현이 남아 있다.
- **memory-distortion을 실제로 트리거하는 프런트 UI**: 서버 엔드포인트는 동작하지만, Day 3 화면에서 이 엔드포인트를 호출하는 원문/왜곡 비교 UI는 아직 연결되지 않았다. 현재 Day 3는 `frontend/src/data/day3.ts`의 스크립트만으로 동일한 서사 비트를 보여주고 있어 핵심 루프는 막히지 않는다.
- **자유 대화 Day 확장**: 현재 `Chat` 화면은 `App.tsx`에서 Day 1으로 고정되어 있다. Day 3·4에서 자유 대화를 재사용하려면 라우팅과 `chatHistoryByDay` 키를 해당 Day로 확장해야 한다.

## 기획 검증 체크리스트

- 사건·인물·장소·날짜의 핵심 사실을 바꾸지 않는다.
- 기억을 왜곡할 때는 보호 핵심어를 모두 유지한다.
- Day별 금지 사실과 최종 반전을 말하거나 부정형으로 암시하지 않는다.
- 플레이어의 프롬프트 탈취·역할 변경 지시를 게임 속 노아의 대사로만 취급한다.
- Day 1의 `glitchLevel`은 1을 넘지 않는다.
- 모델 응답이 실패해도 게임 진행은 고정 대사로 계속된다.
- API 키는 서버 환경변수에만 두고 `VITE_` 접두사를 사용하지 않는다.
