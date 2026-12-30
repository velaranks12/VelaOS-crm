"use client";

import Button from "@/components/_ui/button";
import { setLook, useVela } from "@/stores/vela-store";
import MoonIcon from "@/public/assets/images/vela/moon.svg";
import SunIcon from "@/public/assets/images/vela/today.svg";

export default function LookToggle({ name }: { name: "team" | "portal" }) {
  const look = useVela((state) =>
    name === "team" ? state.teamLook : state.portalLook,
  );
  const next = look === "dark" ? "light" : "dark";
  const Icon = look === "dark" ? SunIcon : MoonIcon;
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={`Switch to ${next} colors`}
      onClick={() => setLook(name, next)}
    >
      <Icon aria-hidden className="size-[18px]" />
    </Button>
  );
}
