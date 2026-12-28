import { httpResource } from "@angular/common/http";
import { Component } from "@angular/core";

import { API_BASE_URL } from "@/app/api";

@Component({
  selector: "rh-home",
  templateUrl: "./home.html",
  styleUrl: "./home.css",
})
export class Home {
  protected readonly apiStatus = httpResource.text(
    () => `${API_BASE_URL}/health`,
  );
}
