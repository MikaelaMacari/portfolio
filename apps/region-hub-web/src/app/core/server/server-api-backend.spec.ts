import {
  FetchBackend,
  HttpErrorResponse,
  HttpRequest,
} from "@angular/common/http";
import { RESPONSE_INIT } from "@angular/core";
import { TestBed } from "@angular/core/testing";
import { of, throwError } from "rxjs";

import {
  API_TIMEOUT_MS,
  SERVICE_UNAVAILABLE_STATUS,
} from "./models/server.constants";
import { ServerApiBackend } from "./server-api-backend";

describe("ServerApiBackend", () => {
  const responseInit: ResponseInit = {};
  const request = new HttpRequest("GET", "/region-intelligence/api/countries");

  beforeEach(() => {
    delete responseInit.status;
    TestBed.configureTestingModule({
      providers: [
        ServerApiBackend,
        { provide: RESPONSE_INIT, useValue: responseInit },
      ],
    });
  });

  afterEach(() => vi.restoreAllMocks());

  it("sends the request to the API server with a time limit", () => {
    const handle = vi
      .spyOn(FetchBackend.prototype, "handle")
      .mockReturnValue(of());

    TestBed.inject(ServerApiBackend).handle(request);

    const sent = handle.mock.calls[0]![0];
    expect(sent.url).toBe("http://localhost:3001/api/countries");
    expect(sent.timeout).toBe(API_TIMEOUT_MS);
  });

  it.each([
    [0, SERVICE_UNAVAILABLE_STATUS],
    [500, SERVICE_UNAVAILABLE_STATUS],
    [404, undefined],
  ])("answers an API failure with status %i as %s", (status, expected) => {
    vi.spyOn(FetchBackend.prototype, "handle").mockReturnValue(
      throwError(() => new HttpErrorResponse({ status })),
    );

    TestBed.inject(ServerApiBackend)
      .handle(request)
      .subscribe({ error: () => undefined });

    expect(responseInit.status).toBe(expected);
  });
});
