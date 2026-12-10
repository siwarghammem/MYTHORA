import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/auth-page";
import { metadata } from "@/lib/mythora";
export const Route = createFileRoute("/reset-password")({
  head: () =>
    metadata(
      "Reset your password",
      "Open a fresh chapter with a new password for your MYTHORA account.",
    ),
  component: ResetPasswordPage,
});
