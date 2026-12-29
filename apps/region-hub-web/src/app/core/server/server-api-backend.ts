import {
  FetchBackend,
  HttpErrorResponse,
  type HttpEvent,
  type HttpRequest,
} from "@angular/common/http";
import { Injectable, RESPONSE_INIT, inject } from "@angular/core";
import { tap } from "rxjs";

import { APP_BASE_PATH } from "@/app/core/models/app.constants";

import {
  API_ORIGIN_ENV_KEY,
  API_TIMEOUT_MS,
  SERVICE_UNAVAILABLE_STATUS,
  DEFAULT_API_ORIGIN,
} from "./models/server.constants";
import { toApiServerUrl } from "./server-api-url";

import type { Observable } from "rxjs";

@Injectable()
export class ServerApiBackend extends FetchBackend {
  private readonly responseInit = inject(RESPONSE_INIT, { optional: true });
  private readonly apiOrigin =
    process.env[API_ORIGIN_ENV_KEY] ?? DEFAULT_API_ORIGIN;

  override handle(
    request: HttpRequest<unknown>,
  ): Observable<HttpEvent<unknown>> {
    const serverRequest = request.clone({
      url: toApiServerUrl(request.url, APP_BASE_PATH, this.apiOrigin),
      timeout: API_TIMEOUT_MS,
    });

    return super
      .handle(serverRequest)
      .pipe(tap({ error: (error) => this.reportUnavailable(error) }));
  }

  private reportUnavailable(error: unknown): void {
    const isServerFailure =
      error instanceof HttpErrorResponse &&
      (error.status === 0 || error.status >= 500);

    if (isServerFailure && this.responseInit) {
      this.responseInit.status = SERVICE_UNAVAILABLE_STATUS;
    }
  }
}
