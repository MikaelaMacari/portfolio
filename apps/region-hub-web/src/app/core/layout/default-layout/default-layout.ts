import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";

import { Navbar } from "@/app/core/layout/navbar/navbar";

@Component({
  selector: "rh-default-layout",
  imports: [Navbar, RouterOutlet],
  templateUrl: "./default-layout.html",
})
export class DefaultLayout {}
