import { TestBed } from "@angular/core/testing";

import { ToggleGroup } from "./toggle-group";

describe("ToggleGroup", () => {
  it("marks the selected option and reports the chosen one", async () => {
    const fixture = TestBed.createComponent(ToggleGroup<string>);
    const chosen: string[] = [];
    fixture.componentRef.setInput("ariaLabel", "View");
    fixture.componentRef.setInput("options", [
      { value: "table", label: "Table" },
      { value: "grid", label: "Grid" },
    ]);
    fixture.componentRef.setInput("selected", "table");
    fixture.componentInstance.selectedChange.subscribe((value) =>
      chosen.push(value),
    );
    await fixture.whenStable();
    const buttons = (fixture.nativeElement as HTMLElement).querySelectorAll(
      "button",
    );

    buttons[1]?.click();

    expect(
      Array.from(buttons, (button) => button.getAttribute("aria-pressed")),
    ).toEqual(["true", "false"]);
    expect(chosen).toEqual(["grid"]);
  });
});
