import { join } from "node:path";

import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from "@angular/ssr/node";
import express, { static as serveStatic } from "express";

import { APP_BASE_PATH } from "./app/core/models/app.constants";
import {
  DEFAULT_SERVER_PORT,
  HASHED_FILE_CACHE_CONTROL,
  HASHED_FILE_PATTERN,
  STATIC_MAX_AGE,
} from "./app/core/server/models/server.constants";

const browserDistFolder = join(import.meta.dirname, "../browser");

const app = express();
const angularApp = new AngularNodeAppEngine();

app.use(
  APP_BASE_PATH,
  serveStatic(browserDistFolder, {
    maxAge: STATIC_MAX_AGE,
    index: false,
    redirect: false,
    setHeaders: (res, filePath) => {
      if (HASHED_FILE_PATTERN.test(filePath)) {
        res.setHeader("Cache-Control", HASHED_FILE_CACHE_CONTROL);
      }
    },
  }),
);

app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

if (isMainModule(import.meta.url)) {
  const port = process.env["PORT"] || DEFAULT_SERVER_PORT;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
