import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "./login";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Sign in — AgriStock" }] }),
  component: LoginPage,
});
