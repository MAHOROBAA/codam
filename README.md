# 코담

iPad 우선 뜨개 기록 앱. 개발 기준은 [MVP 개발명세서](./CODAM-MVP-HANDOFF.md)를 따른다.

## 개발 환경

Node.js 24 LTS와 npm을 사용한다.

```sh
npm ci
npm run dev
```

Vite가 출력하는 로컬 주소에서 확인한다. 동일 네트워크의 iPad에서 확인하려면 `npm run dev -- --host 0.0.0.0`으로 실행한다.

```sh
npm run typecheck
npm run build
npm run preview
```

## 구성

- React + TypeScript + Vite
- SCSS Modules: 화면별 스타일
- `styles/common.css`: 기존 Figma 공통 토큰
- `src/styles/global.scss`: 전역 기본 스타일

현재 첫 화면은 공통 컴포넌트 미리보기다. 인증·서버 연동은 후속 작업이다. Pretendard Variable과 Figma 원본 SVG는 앱에 포함되어 외부 CDN 없이 사용한다.

## 공통 UI

`src/components/ui`에서 가져온다. 색상은 기존 공통 토큰을 재사용한다. 비활성 색상은 개발명세서의 `#A39BAF`를 적용했다. 모바일 레이아웃은 화면 넘침 방지만 처리했으며, 모바일 디자인 검수는 후속 작업이다.

| 파일 | 컴포넌트 |
| --- | --- |
| `Icon.tsx`, `Button.tsx` | Icon, Button, IconButton |
| `Fields.tsx` | FormField, TextInput, TextArea, DateField |
| `Choices.tsx`, `Select.tsx` | Checkbox, Toggle, Tag, TagInput, Tabs, Select |
| `Modal.tsx` | Modal, AlertDialog, ConfirmDialog |
| `Navigation.tsx` | SidebarNav, SidebarNavItem, EmptyState |
| `Uploads.tsx` | FileUpload, PhotoUpload, PhotoSelectItem |

```tsx
import { Button, TextInput, ConfirmDialog } from './components/ui'

<TextInput label="프로젝트 명" required maxLength={20} hint="최대 20자" />
<Button variant="secondary" icon="add-image">사진 업로드</Button>
<ConfirmDialog
  open={open}
  onClose={() => setOpen(false)}
  title="프로젝트 삭제"
  heading="프로젝트를 삭제할까요?"
  danger
  confirmLabel="프로젝트 삭제"
  onConfirm={handleDelete}
>
  삭제한 프로젝트는 복구할 수 없어요.
</ConfirmDialog>
```

- 기본 버튼은 `type="button"`. 폼 저장 시 `type="submit"`을 지정한다.
- 입력은 기본 HTML 속성(`name`, `required`, `disabled`, `maxLength` 등)을 지원한다. FormField는 render prop으로 라벨·설명·오류 ID를 컨트롤에 전달한다.
- Select, Tabs, TagInput, 업로드 컴포넌트의 값은 부모에서 관리한다. Tabs의 각 항목에는 `content`를 제공한다.
- Modal은 native dialog로 배경 조작을 차단하고 포커스를 제한한다. Escape로 닫고 호출 버튼으로 포커스를 돌려준다. 본문만 스크롤한다. 배경 클릭 닫기는 기본적으로 꺼져 있다.
- ConfirmDialog의 `busy`는 중복 조작과 닫기를 막는다. 비동기 요청의 오류·완료 상태는 호출 화면에서 처리한다.
- 업로드는 로컬 파일 선택·검증·미리보기만 제공한다. 서버 업로드와 영구 저장은 별도로 연결한다. 파일 크기·개수 제한은 props로 주입한다. 미리보기의 제한값은 제품 정책 확정으로 간주하지 않는다.
- PhotoUpload의 선택 사진은 `selectedIndex`와 `onSelect`로 제어한다. 미리보기 URL은 파일 제거·컴포넌트 해제 시 정리한다.
- Icon은 Figma 원본 SVG를 사용한다. 단색 아이콘은 CSS mask로 주변 텍스트 색을 따르고, 체크 표시는 원본의 두 색을 유지한다.

## 검증

```sh
npx playwright install chromium
npm test
```

Playwright는 개발 서버를 자동 실행한다. iPad 1366×1024에서 입력 상태, 키보드 선택·탭 이동, 모달 포커스·스크롤·복귀, 파일 형식 오류, 사진 선택·삭제를 확인한다. 좁은 뷰포트의 가로 넘침도 검사한다. 스크린샷·실패 trace는 커밋에서 제외한 `test-results/`에 저장한다. 실제 iPad Safari·터치 검증은 별도로 필요하다.

환경 변수 파일과 비밀 키는 커밋하지 않는다. 브라우저에 포함되는 `VITE_` 변수에는 공개 가능한 값만 사용한다.
