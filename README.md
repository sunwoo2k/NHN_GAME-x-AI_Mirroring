# NHN_GAME-X-AI_Mirroring

심리 미스터리 웹 게임 《미러링》입니다. 프런트엔드는 React 19, TypeScript, Vite로 구성되고, AI-소피 대화는 별도 Node 프록시를 통해 OpenAI Responses API를 호출합니다.

## 로컬 실행

현재 Vite 8과 Oxlint의 실행 조건에 맞춰 Node.js `20.19.0+` 또는 `22.12.0+`가 필요합니다.

```bash
npm --prefix frontend ci
cp .env.example .env.local
```

`.env.local`의 `OPENAI_API_KEY`에 서버용 API 키를 입력한 뒤 실행합니다.

```bash
npm run dev
```

브라우저에서 Vite가 출력한 주소를 엽니다. 루트의 `npm run dev`는 AI 프록시와 프런트엔드를 함께 실행합니다.

API 키가 없거나 모델 호출·기획 검증이 실패하면 게임은 중단되지 않고 안전한 고정 대사로 전환됩니다. 실제 LLM 연결 여부는 다음 주소에서 확인할 수 있습니다.

```text
http://127.0.0.1:8787/api/ai/health
```

## 검증

```bash
npm run check
```

이 명령은 기획 제약 테스트, 프런트엔드 린트, 프로덕션 빌드를 순서대로 실행합니다.

AI 구조와 Day 2~5 확장 방식은 [`docs/ai-architecture.md`](docs/ai-architecture.md)를 참고하세요.
