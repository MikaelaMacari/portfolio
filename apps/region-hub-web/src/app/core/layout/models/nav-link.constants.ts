import { COUNTRIES_PATH } from "./path.constants";

import type { NavLink } from "./nav-link.model";

export const NAV_LINKS: readonly NavLink[] = [
  { label: "Countries", path: COUNTRIES_PATH },
  { label: "Organizations", path: "/organizations" },
  { label: "Fundings", path: "/tenders" },
  { label: "News", path: "/news" },
];
