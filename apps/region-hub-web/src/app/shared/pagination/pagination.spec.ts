import { PAGE_GAP } from "@/app/shared/models/pagination.constants";

import { getVisiblePages } from "./pagination";

describe("getVisiblePages", () => {
  it("shows the ends, the neighbours and gaps between them", () => {
    expect(getVisiblePages(5, 11)).toEqual([
      1,
      PAGE_GAP,
      4,
      5,
      6,
      PAGE_GAP,
      11,
    ]);
  });

  it("shows every page when there are only a few", () => {
    expect(getVisiblePages(2, 3)).toEqual([1, 2, 3]);
  });
});
