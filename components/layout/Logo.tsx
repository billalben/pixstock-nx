import Link from "next/link";
import { SITE_NAME } from "@/config/site";

export default function Logo({
  className = "",
  onClick,
}: {
  className?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href="/"
      onClick={onClick}
      className={`font-medium tracking-[-0.5px] text-primary ${className}`}
    >
      {SITE_NAME}
    </Link>
  );
}
