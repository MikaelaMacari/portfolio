import {
  FetchBackend,
  type HttpEvent,
  type HttpRequest,
} from "@angular/common/http";
import { Injectable } from "@angular/core";

import { APP_BASE_PATH } from "@/app/core/models/app.constants";

import {
  API_ORIGIN_ENV_KEY,
  DEFAULT_API_ORIGIN,
} from "./models/server.constants";
import { toApiServerUrl } from "./server-api-url";

import type { Observable } from "rxjs";

@Injectable()
export class ServerApiBackend extends FetchBackend {
  private readonly apiOrigin =
    process.env[API_ORIGIN_ENV_KEY] ?? DEFAULT_API_ORIGIN;

  override handle(
    request: HttpRequest<unknown>,
  ): Observable<HttpEvent<unknown>> {
    return super.handle(
      request.clone({
        url: toApiServerUrl(request.url, APP_BASE_PATH, this.apiOrigin),
      }),
    );
  }
}
