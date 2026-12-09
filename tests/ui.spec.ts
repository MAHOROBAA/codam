import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("iPad layout loads local assets and exposes valid field states", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await expect(
    page.getByRole("heading", { name: "코담 공통 컴포넌트" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "기본 비활성", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByRole("textbox", { name: "비활성 상태" }),
  ).toBeDisabled();
  await expect(
    page.getByRole("textbox", { name: "오류 상태" }),
  ).toHaveAttribute("aria-invalid", "true");
  await page
    .getByRole("textbox", { name: "이메일", exact: false })
    .first()
    .fill("codam@example.com");
  await expect(
    page.getByRole("textbox", { name: "이메일", exact: false }).first(),
  ).toHaveValue("codam@example.com");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(() =>
      document.fonts.check('18px "Pretendard Variable"'),
    ),
  ).toBe(true);
  // Every icon mask must resolve to a real, local SVG with nonzero dimensions.
  const masks = await page
    .locator('span[style*="--icon-url"]')
    .evaluateAll((nodes) =>
      nodes.map((node) => ({
        url: getComputedStyle(node).maskImage,
        width: node.getBoundingClientRect().width,
        height: node.getBoundingClientRect().height,
      })),
    );
  for (const mask of masks) {
    expect(mask.url).not.toContain("undefined");
    expect(mask.width).toBe(24);
    expect(mask.height).toBe(24);
  }
  await page.screenshot({ path: "test-results/ui-ipad.png", fullPage: true });
  expect(errors).toEqual([]);
});

test("select, tags, checkbox, toggle and tabs work by keyboard", async ({
  page,
}) => {
  const select = page.getByRole("combobox", { name: "사용 기법" });
  await select.focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(select).toContainText("코바늘");
  await expect(select).toHaveAttribute("aria-expanded", "false");
  await select.click();
  await page.keyboard.press("Escape");
  await expect(select).toBeFocused();
  const entry = page.getByRole("textbox", { name: "기법 태그 직접입력" });
  await entry.fill("무늬뜨기");
  await entry.press("Enter");
  await expect(
    page.getByRole("button", { name: "무늬뜨기 삭제" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "무늬뜨기 삭제" }).click();
  await expect(page.getByRole("button", { name: "무늬뜨기 삭제" })).toHaveCount(
    0,
  );
  const checkbox = page.getByRole("checkbox", { name: "약관에 동의해요" });
  await checkbox.focus();
  await page.keyboard.press("Space");
  await expect(checkbox).toBeChecked();
  const toggle = page.getByRole("switch", { name: "계정 연동" });
  await toggle.focus();
  await page.keyboard.press("Space");
  await expect(toggle).toBeChecked();
  await page.getByRole("tab", { name: "아이디" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "비밀번호" })).toBeFocused();
  await expect(page.getByRole("tabpanel")).toHaveText("비밀번호 찾기 영역");
});

test("modal traps focus, closes with Escape and restores the trigger", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "확인", exact: true });
  await trigger.click();
  const dialog = page.getByRole("alertdialog", { name: "작성 취소" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "계속 작성" })).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByRole("button", { name: "나가기" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "계속 작성" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
});

test("long modal keeps header and actions visible while its body scrolls", async ({
  page,
}) => {
  await page.getByRole("button", { name: "긴 내용 보기" }).click();
  const dialog = page.getByRole("dialog", { name: "긴 내용 확인" });
  await expect(dialog).toBeVisible();
  const geometry = await dialog.evaluate((node) => {
    const body = node.querySelector("header")!.nextElementSibling!;
    const rect = node.getBoundingClientRect();
    return {
      top: rect.top,
      bottom: rect.bottom,
      viewport: innerHeight,
      scrolling: body.scrollHeight > body.clientHeight,
    };
  });
  expect(geometry.scrolling).toBe(true);
  expect(geometry.top).toBeGreaterThanOrEqual(0);
  expect(geometry.bottom).toBeLessThanOrEqual(geometry.viewport);
  await expect(
    dialog.getByRole("button", { name: "닫기", exact: true }).last(),
  ).toBeInViewport();
  await page.screenshot({ path: "test-results/ui-modal.png" });
  await dialog
    .getByRole("button", { name: "닫기", exact: true })
    .last()
    .click();
  await expect(dialog).not.toBeVisible();
});

test("file type validation preserves valid selection; photo selection and deletion work", async ({
  page,
}) => {
  const input = page.getByLabel("도안", { exact: true });
  await input.setInputFiles({
    name: "pattern.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.4"),
  });
  await expect(page.getByText("pattern.pdf", { exact: true })).toBeVisible();
  await input.setInputFiles({
    name: "wrong.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("text"),
  });
  await expect(page.getByText("지원하지 않는 파일 형식이에요.")).toBeVisible();
  await expect(page.getByText("pattern.pdf", { exact: true })).toBeVisible();
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
    "base64",
  );
  await page.getByLabel("사진", { exact: true }).setInputFiles([
    { name: "one.png", mimeType: "image/png", buffer: png },
    { name: "two.png", mimeType: "image/png", buffer: png },
  ]);
  await page.getByRole("button", { name: "사진 2", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "사진 2 (대표사진)", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "사진 1 삭제", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "사진 1 (대표사진)", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("narrow viewport has no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "경고 확인", exact: true }).click();
  const dialog = page.getByRole("alertdialog", { name: "프로젝트 삭제" });
  await expect(
    dialog.getByRole("button", { name: "프로젝트 삭제", exact: true }),
  ).toBeInViewport();
});
