import { test, expect } from "@playwright/test";

test.describe("Prolog Integration Engine", () => {
  test("schedules two three-period blocks with a full day between them", async ({
    page,
  }) => {
    await page.goto("./");
    const skillForm = page.locator("#skill-form");
    await skillForm.locator("#skill-name-input input").fill("math");
    await skillForm.locator("button").click();
    const teacherForm = page.locator("#teacher-form");
    await teacherForm.locator("#teacher-name-input input").fill("Ms. Ada");
    await teacherForm.locator("#teacher-name-input input").press("Enter");
    const teacherCard = teacherForm.locator(".teacher-card");
    await teacherCard.getByRole("combobox").click();
    await page.getByRole("option", { name: "math" }).click();
    const courseForm = page.locator("#course-form");
    await courseForm.locator("#course-name-input input").fill("Algebra");
    await courseForm.locator("#course-name-input button").click();
    const courseCard = courseForm.locator(".course-card");
    await courseCard.getByRole("combobox").first().click();
    await page.getByRole("option", { name: "math" }).click();
    const increment = courseCard.getByRole("button", {
      name: "Increase classes per week",
    });
    for (let index = 0; index < 5; index++) await increment.click();
    await courseCard
      .getByRole("switch", { name: "Enable Consecutive classes per block" })
      .click();
    await courseCard
      .getByRole("switch", { name: "Enable Full days between blocks" })
      .click();
    await courseCard
      .getByRole("button", { name: "Increase Consecutive classes per block" })
      .click();
    await courseCard
      .getByRole("button", { name: "Increase Full days between blocks" })
      .click();
    await page.getByRole("button", { name: "View Schedule" }).click();
    const grid = page.locator("table");
    await expect(grid).toBeVisible({ timeout: 10000 });
    await expect(grid).toContainText("Algebra");
    const cards = await page
      .locator(".rounded-md.border[data-class-index]")
      .evaluateAll((elements) =>
        elements.map((element) => ({
          day: Number(element.getAttribute("data-day")),
          period: Number(element.getAttribute("data-period")),
          index: Number(element.getAttribute("data-class-index")),
        })),
      );
    expect(cards).toHaveLength(6);
    const byIndex = new Map(cards.map((item) => [item.index, item]));
    for (const start of [1, 4]) {
      const block = Array.from({ length: 3 }, (_, offset) =>
        byIndex.get(start + offset)!,
      );
      expect(block.every((item) => item.day === block[0].day)).toBe(true);
      expect(block.map((item) => item.period)).toEqual([
        block[0].period,
        block[0].period + 1,
        block[0].period + 2,
      ]);
    }
    expect(byIndex.get(4)!.day - byIndex.get(3)!.day).toBeGreaterThanOrEqual(2);
  });

  test("should load the website, fill out a form and successfully execute a SWI-Prolog query", async ({
    page,
  }) => {
    await page.goto("./");

    // Explicitly assert page identity
    await expect(page.locator("h1")).toHaveText("Declarative Class Scheduler");

    // --- 1. Add Skill ---
    const skillForm = page.locator("#skill-form");
    await skillForm.locator("#skill-name-input input").fill("chemistry");
    await skillForm.locator("button").click();

    // Assert skill collection rendering
    await expect(skillForm.locator(".skill-pill")).toContainText("chemistry");

    // --- 2. Add Teacher ---
    const teacherForm = page.locator("#teacher-form");
    await teacherForm.locator("#teacher-name-input input").fill("Mr. Jansen");
    await teacherForm.locator("#teacher-name-input input").press("Enter");

    // Verify card insertion inside scope and add skill inside card
    const teacherCard = teacherForm.locator(".teacher-card");
    await expect(teacherCard).toContainText("Mr. Jansen");
    await teacherCard.getByRole("combobox").click();
    await page.getByRole("option", { name: "chemistry" }).click();

    for await (const text of ["Mr. Jansen", "chemistry"]) {
      await expect(teacherCard).toContainText(text);
    }

    // --- 3. Add Course ---
    const courseForm = page.locator("#course-form");
    await courseForm
      .locator("#course-name-input input")
      .fill("Organic Chemistry 101");
    await courseForm.locator("#course-name-input button").click();

    // Verify card insertion inside scope and add skill inside card
    const courseCard = courseForm.locator(".course-card");
    await expect(courseCard).toContainText("Organic Chemistry 101");
    await courseCard.getByRole("combobox").first().click();
    await page.getByRole("option", { name: "chemistry" }).click();

    for await (const text of ["Organic Chemistry 101", "chemistry"]) {
      await expect(courseCard).toContainText(text);
    }

    // --- 4. Submit and Process Prolog Solution ---
    await page.getByRole("button", { name: "View Schedule" }).click();

    // Verify route hydration and UI resolution
    await expect(
      page.getByRole("heading", { name: "Generated Schedule Grid" }),
    ).toBeVisible();

    const grid = page.locator("table");
    await expect(grid).toBeVisible({ timeout: 10000 });
    for await (const text of ["Organic Chemistry 101", "Mr. Jansen"]) {
      await expect(grid).toContainText(text);
    }
  });

  test("should schedule a class in a room with the required facility", async ({
    page,
  }) => {
    await page.goto("./");

    await expect(page.locator("h1")).toHaveText("Declarative Class Scheduler");

    // --- 1. Add Skill ---
    const skillForm = page.locator("#skill-form");
    await skillForm.locator("#skill-name-input input").fill("math");
    await skillForm.locator("button").click();

    // --- 2. Add Facility ---
    const facilityForm = page.locator("#facility-form");
    await facilityForm.locator("#facility-name-input input").fill("projector");
    await facilityForm.locator("button").click();
    await expect(
      facilityForm.locator(".facility-pill", { hasText: "projector" }),
    ).toBeVisible();

    // --- 3. Add Teacher with math skill ---
    const teacherForm = page.locator("#teacher-form");
    await teacherForm.locator("#teacher-name-input input").fill("Ms. Ada");
    await teacherForm.locator("#teacher-name-input input").press("Enter");

    const teacherCard = teacherForm.locator(".teacher-card");
    await teacherCard.getByRole("combobox").click();
    await page.getByRole("option", { name: "math" }).click();

    // --- 4. Add Room with projector facility ---
    const roomForm = page.locator("#room-form");
    await roomForm.locator("#room-name-input input").fill("Room 101");
    await roomForm.locator("#room-name-input input").press("Enter");

    const roomCard = roomForm.locator(".room-card");
    await expect(roomCard).toContainText("Room 101");
    // Add projector facility to the room
    await roomCard.getByRole("combobox").click();
    await page.getByRole("option", { name: "projector" }).click();

    // --- 5. Add Course requiring math skill and projector facility ---
    const courseForm = page.locator("#course-form");
    await courseForm.locator("#course-name-input input").fill("Algebra");
    await courseForm.locator("#course-name-input button").click();

    const courseCard = courseForm.locator(".course-card");
    await expect(courseCard).toContainText("Algebra");
    // Add math skill
    await courseCard.getByRole("combobox").first().click();
    await page.getByRole("option", { name: "math" }).click();
    // Add projector facility requirement
    await courseCard.getByRole("combobox").nth(1).click();
    await page.getByRole("option", { name: "projector" }).click();

    // --- 6. Submit and Process Prolog Solution ---
    await page.getByRole("button", { name: "View Schedule" }).click();

    // Verify route hydration and UI resolution
    await expect(
      page.getByRole("heading", { name: "Generated Schedule Grid" }),
    ).toBeVisible();

    const grid = page.locator("table");
    await expect(grid).toBeVisible({ timeout: 10000 });
    await expect(grid).toContainText("Algebra");

    // Assert the class card has a data-room attribute with the room slug
    const classCard = page
      .locator(".rounded-md.border[data-class-index]")
      .first();
    await expect(classCard).toHaveAttribute("data-room");
    const roomAttr = await classCard.getAttribute("data-room");
    expect(roomAttr).toBeTruthy();
    // The room slug should contain "room" prefix
    expect(roomAttr).toContain("room");
  });

  test("should assert that no conflict-free timetable could be found given incompatible course requirements and teacher skills", async ({
    page,
  }) => {
    await page.goto("./");

    await expect(page.locator("h1")).toHaveText("Declarative Class Scheduler");

    // --- 1. Add Skills ---
    const skillForm = page.locator("#skill-form");
    for await (const skill of ["chemistry", "biology"]) {
      await skillForm.locator("#skill-name-input input").fill(skill);
      await skillForm.locator("#skill-name-input button").click();
      await expect(
        skillForm.locator(".skill-pill", { hasText: skill }),
      ).toBeVisible();
    }

    // --- 2. Add Teacher with chemistry skill ---
    const teacherForm = page.locator("#teacher-form");
    await teacherForm.locator("#teacher-name-input input").fill("Mr. Jansen");
    await teacherForm.locator("#teacher-name-input input").press("Enter");

    const teacherCard = teacherForm.locator(".teacher-card");
    await expect(teacherCard).toContainText("Mr. Jansen");
    await teacherCard.getByRole("combobox").click();
    await page.getByRole("option", { name: "chemistry" }).click();
    await expect(teacherCard).toContainText("chemistry");

    // --- 3. Add Course requiring biology skill ---
    const courseForm = page.locator("#course-form");
    await courseForm.locator("#course-name-input input").fill("Biology 101");
    await courseForm.locator("#course-name-input button").click();

    const courseCard = courseForm.locator(".course-card");
    await expect(courseCard).toContainText("Biology 101");
    await courseCard.getByRole("combobox").first().click();
    await page.getByRole("option", { name: "biology" }).click();
    await expect(courseCard).toContainText("biology");

    // --- 4. Submit and Process Prolog Solution ---
    await page.getByRole("button", { name: "View Schedule" }).click();

    // Verify route hydration and UI resolution
    await expect(
      page.getByRole("heading", { name: "Generated Schedule Grid" }),
    ).toBeVisible();

    await expect(
      page.getByText(
        "No conflict-free timetable could be found. Try adding more teacher availability or relaxing course constraints.",
      ),
    ).toBeVisible({ timeout: 10000 });

    await expect(page.locator("table")).toHaveCount(0);
  });
});
