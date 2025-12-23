import type { SVGProps } from "react";

export function SmartFarmLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 2L6 8l6 6 6-6-6-6z" />
      <path d="M6 8v8c0 2.2 1.8 4 4 4h4" />
      <path d="M18 16c-2.2 0-4-1.8-4-4V8" />
      <path d="M12 14v6" />
      <path d="M12 20h4" />
    </svg>
  );
}
