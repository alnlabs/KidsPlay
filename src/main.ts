import { mountApp } from "./ui/app";
import "./styles.css";

const root = document.querySelector("#app");
if (!root) {
  throw new Error("KidsPlay root #app not found");
}

mountApp(root as HTMLElement);
