import { createFileRoute } from "@tanstack/react-router";
import { AuthPage } from "@/components/auth-page";
import { metadata } from "@/lib/mythora";
export const Route = createFileRoute("/auth")({
  head: () =>
    metadata(
      "Join the universe",
      "Create your MYTHORA account or sign in to save stories and meet readers.",
    ),
  component: AuthPage,
});
