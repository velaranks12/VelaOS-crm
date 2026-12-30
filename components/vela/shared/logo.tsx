import mark from "@/public/assets/images/vela/mark.png";

export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 192 192" aria-hidden className={className}>
      <image href={mark.src} width="192" height="192" />
    </svg>
  );
}
