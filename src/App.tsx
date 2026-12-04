import { useState } from "react";
import {
  AlertDialog,
  Button,
  Checkbox,
  ConfirmDialog,
  DateField,
  EmptyState,
  FileUpload,
  Icon,
  IconButton,
  Modal,
  PhotoUpload,
  Select,
  SidebarNav,
  SidebarNavItem,
  Tabs,
  Tag,
  TagInput,
  TextArea,
  TextInput,
  Toggle,
  iconNames,
} from "./components/ui";
import styles from "./App.module.scss";

export default function App() {
  const [tags, setTags] = useState(["대바늘"]);
  const [selected, setSelected] = useState(true);
  const [toggle, setToggle] = useState(false);
  const [tab, setTab] = useState("id");
  const [technique, setTechnique] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [photos, setPhotos] = useState<File[]>([]);
  const [cover, setCover] = useState(0);
  const [dialog, setDialog] = useState<
    "alert" | "confirm" | "danger" | "long" | null
  >(null);
  const [message, setMessage] = useState("");
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>CODAM · UI</p>
          <h1>코담 공통 컴포넌트</h1>
          <p>iPad 디자인 기준 · 버튼과 입력을 직접 조작해 볼 수 있어요.</p>
        </div>
        <a
          href="https://www.figma.com/design/MAXgLzO1EmEPWTknfo83yY?node-id=2031-190"
          target="_blank"
          rel="noreferrer"
        >
          Figma 원본 ↗
        </a>
      </header>
      <section className={styles.section} id="buttons">
        <h2>버튼</h2>
        <div className={styles.row}>
          <Button
            icon="add-image"
            onClick={() => setMessage("기본 버튼을 눌렀어요.")}
          >
            기본 버튼
          </Button>
          <Button variant="secondary" icon="add-image">
            보조 버튼
          </Button>
          <Button variant="other">기타 버튼</Button>
          <Button shape="pill" variant="other">
            도안 보기
          </Button>
          <IconButton
            icon="settings"
            label="설정 안내"
            onClick={() => setDialog("alert")}
          />
        </div>
        <div className={styles.row}>
          <Button disabled icon="add-image">
            기본 비활성
          </Button>
          <Button variant="secondary" disabled icon="add-image">
            보조 비활성
          </Button>
        </div>
        <p role="status" className={styles.status}>
          {message}
        </p>
      </section>
      <section className={styles.section} id="inputs">
        <h2>입력</h2>
        <div className={styles.grid}>
          <TextInput
            label="이메일"
            type="email"
            required
            icon="search"
            placeholder="이메일을 입력해 주세요"
            hint="전체 이메일을 입력해 주세요"
          />
          <TextInput
            label="오류 상태"
            type="email"
            icon="search"
            placeholder="이메일을 입력해 주세요"
            error="이메일 형식이 맞지 않아요. 확인 후 다시 입력해 주세요"
          />
          <TextInput
            label="비활성 상태"
            disabled
            icon="search"
            placeholder="이메일을 입력해 주세요"
          />
          <TextInput
            label="프로젝트 명"
            layout="inline"
            required
            maxLength={20}
            placeholder="프로젝트 명을 입력해 주세요"
            hint="최대 20자까지 입력 가능해요"
          />
          <DateField label="시작일" />
          <Select
            label="사용 기법"
            options={[
              { value: "knit", label: "대바늘" },
              { value: "crochet", label: "코바늘" },
              { value: "other", label: "기타" },
            ]}
            value={technique}
            onChange={setTechnique}
          />
        </div>
        <TextArea
          label="메모"
          placeholder="뜨개 메모를 작성해 주세요"
          maxLength={100}
          hint="최대 100자까지 입력할 수 있어요"
        />
      </section>
      <section className={styles.section} id="choices">
        <h2>태그와 선택</h2>
        <div className={styles.row}>
          <Tag selected={selected} onClick={() => setSelected(!selected)}>
            코바늘
          </Tag>
          <Tag>대바늘</Tag>
          <Checkbox label="약관에 동의해요" />
          <Checkbox label="선택 불가" disabled />
          <Toggle
            label="계정 연동"
            checked={toggle}
            onChange={(e) => setToggle(e.target.checked)}
          />
          <Toggle label="연동 불가" disabled />
        </div>
        <TagInput label="기법 태그" value={tags} onChange={setTags} />
      </section>
      <section className={styles.section} id="uploads">
        <h2>파일과 사진</h2>
        <p className={styles.note}>
          선택한 파일은 이 화면에서만 미리 봅니다. 서버 저장은 연결하지
          않았어요.
        </p>
        <FileUpload
          label="도안"
          value={file}
          onChange={setFile}
          maxBytes={20 * 1024 * 1024}
          hint="미리보기에서는 PDF 20MB까지 선택할 수 있어요"
        />
        <PhotoUpload
          value={photos}
          onChange={setPhotos}
          selectedIndex={cover}
          onSelect={setCover}
          maxFiles={20}
          maxBytes={10 * 1024 * 1024}
          hint="미리보기에서는 JPG·PNG·WebP 20장, 한 장당 10MB까지 선택할 수 있어요. 사진을 누르면 대표사진으로 선택됩니다."
        />
      </section>
      <section className={styles.section} id="dialogs">
        <h2>모달</h2>
        <div className={styles.row}>
          <Button variant="secondary" onClick={() => setDialog("alert")}>
            안내
          </Button>
          <Button variant="secondary" onClick={() => setDialog("confirm")}>
            확인
          </Button>
          <Button variant="secondary" onClick={() => setDialog("danger")}>
            경고 확인
          </Button>
          <Button variant="secondary" onClick={() => setDialog("long")}>
            긴 내용 보기
          </Button>
        </div>
      </section>
      <section className={styles.section} id="navigation">
        <h2>탭·메뉴·빈 상태</h2>
        <div className={styles.navGrid}>
          <SidebarNav label="미리보기 메뉴">
            <SidebarNavItem href="#buttons">홈</SidebarNavItem>
            <SidebarNavItem href="#navigation" active>
              진행 중인 프로젝트
            </SidebarNavItem>
            <SidebarNavItem href="#uploads">실 보관함</SidebarNavItem>
          </SidebarNav>
          <div>
            <Tabs
              label="계정 찾기"
              items={[
                { value: "id", label: "아이디", content: "아이디 찾기 영역" },
                {
                  value: "password",
                  label: "비밀번호",
                  content: "비밀번호 찾기 영역",
                },
              ]}
              value={tab}
              onChange={setTab}
            />
            <EmptyState />
          </div>
        </div>
      </section>
      <section className={styles.section} id="icons">
        <h2>아이콘</h2>
        <div className={styles.icons}>
          {iconNames.map((name) => (
            <div key={name}>
              <Icon name={name} />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </section>
      <AlertDialog
        open={dialog === "alert"}
        onClose={() => setDialog(null)}
        title="안내"
        heading="진행 중인 프로젝트가 가득 찼어요"
      >
        진행 중인 프로젝트는 최대 10개까지 등록할 수 있어요.
      </AlertDialog>
      <ConfirmDialog
        open={dialog === "confirm"}
        onClose={() => setDialog(null)}
        title="작성 취소"
        heading="저장하지 않고 나갈까요?"
        cancelLabel="계속 작성"
        confirmLabel="나가기"
        onConfirm={() => {
          setDialog(null);
          setMessage("확인 버튼을 눌렀어요.");
        }}
      >
        지금까지 입력하거나 수정한 내용은 저장되지 않아요.
      </ConfirmDialog>
      <ConfirmDialog
        open={dialog === "danger"}
        onClose={() => setDialog(null)}
        title="프로젝트 삭제"
        heading="프로젝트를 삭제할까요?"
        danger
        confirmLabel="프로젝트 삭제"
        onConfirm={() => {
          setDialog(null);
          setMessage(
            "삭제 확인 동작을 확인했어요. 실제 데이터는 삭제하지 않습니다.",
          );
        }}
      >
        ‘멜팅셔츠’를 삭제하면 이 프로젝트의 진행 기록, 첨부한 도안과 사진도 함께
        삭제돼요. 삭제한 프로젝트는 복구할 수 없어요.
      </ConfirmDialog>
      <Modal
        open={dialog === "long"}
        onClose={() => setDialog(null)}
        title="긴 내용 확인"
        footer={<Button onClick={() => setDialog(null)}>닫기</Button>}
      >
        {Array.from({ length: 25 }, (_, i) => (
          <p key={i}>
            내용 {i + 1}. 긴 본문에서도 제목과 하단 버튼을 유지하고 가운데
            내용만 스크롤합니다.
          </p>
        ))}
      </Modal>
    </main>
  );
}
