import { SEARCH_BAR_HIDDEN_DATA_KEY } from "./core/layout/models/search.constants";
import { COUNTRIES_SEARCH } from "./pages/countries/models/country-search.constants";

import type { Routes } from "@angular/router";

const countries = () =>
  import("./pages/countries/countries").then((m) => m.CountriesPage);
const organizations = () =>
  import("./pages/organizations/organizations").then(
    (m) => m.OrganizationsPage,
  );
const tenders = () =>
  import("./pages/tenders/tenders").then((m) => m.TendersPage);
const news = () => import("./pages/news/news").then((m) => m.NewsPage);

export const routes: Routes = [
  {
    path: "",
    loadComponent: () =>
      import("./core/layout/default-layout/default-layout").then(
        (m) => m.DefaultLayout,
      ),
    children: [
      {
        path: "",
        title: "Region Intelligence",
        data: { [SEARCH_BAR_HIDDEN_DATA_KEY]: true },
        loadComponent: () => import("./home/home").then((m) => m.Home),
      },
      {
        path: "countries",
        data: { search: COUNTRIES_SEARCH },
        title: "Countries · Region Intelligence",
        loadComponent: countries,
      },
      {
        path: "countries/:slug",
        title: "Countries · Region Intelligence",
        loadComponent: () =>
          import("./pages/countries/country/country").then(
            (m) => m.CountryPage,
          ),
      },
      {
        path: "organizations",
        title: "Organizations · Region Intelligence",
        loadComponent: organizations,
        children: [{ path: ":id", children: [] }],
      },
      {
        path: "tenders",
        title: "Fundings · Region Intelligence",
        loadComponent: tenders,
      },
      {
        path: "news",
        title: "News · Region Intelligence",
        loadComponent: news,
      },
    ],
  },
  { path: "**", redirectTo: "" },
];
