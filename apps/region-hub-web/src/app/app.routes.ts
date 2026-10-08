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
        loadComponent: () => import("./home/home").then((m) => m.Home),
      },
      {
        path: "countries",
        loadComponent: countries,
        children: [{ path: ":slug", children: [] }],
      },
      {
        path: "organizations",
        loadComponent: organizations,
        children: [{ path: ":id", children: [] }],
      },
      { path: "tenders", loadComponent: tenders },
      { path: "news", loadComponent: news },
    ],
  },
  { path: "**", redirectTo: "" },
];
