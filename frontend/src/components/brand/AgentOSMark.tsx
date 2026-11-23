/**
 * The Agent OS node-graph mark, traced from the Figma export.
 *
 * `tone="light"` is the flat near-white treatment used on the dark gradient
 * panel; `tone="brand"` is the indigo/navy gradient version used beside the
 * wordmark on white.
 */

type Tone = "light" | "brand";

export default function AgentOSMark({
  tone = "brand",
  className,
}: {
  tone?: Tone;
  className?: string;
}) {
  if (tone === "light") {
    return (
      <svg
        viewBox="72 120 29 56"
        width="29"
        height="56"
        fill="none"
        className={className}
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M78.9404 140.263L94.0804 124.669C94.7545 123.974 95.8245 123.837 96.655 124.338C97.8545 125.062 97.9978 126.733 96.9387 127.647L80.4711 141.858C80.0306 142.238 79.3684 142.215 78.9554 141.806C78.5273 141.382 78.5206 140.696 78.9404 140.263Z"
          fill="#EAEAEA"
        />
        <path
          d="M78.2374 170.43L94.2728 155.742C94.9867 155.088 96.0631 155.012 96.8625 155.561C98.0172 156.353 98.0615 158.029 96.9503 158.88L79.6712 172.111C79.209 172.465 78.5493 172.404 78.1612 171.971C77.7589 171.523 77.7928 170.838 78.2374 170.43Z"
          fill="#E8E8ED"
        />
        <path
          d="M79.7766 144.095L93.7515 151.719C94.3737 152.059 94.6748 152.781 94.4759 153.457C94.1886 154.433 93.0266 154.851 92.1749 154.284L78.9324 145.468C78.5781 145.232 78.4685 144.765 78.6814 144.398C78.9021 144.019 79.3891 143.884 79.7766 144.095Z"
          fill="#D8D8D8"
        />
        <path
          d="M95 131.894C98.3137 131.894 101 129.231 101 125.947C101 122.663 98.3137 120 95 120C91.6863 120 89 122.663 89 125.947C89 129.231 91.6863 131.894 95 131.894Z"
          fill="white"
        />
        <path
          d="M77.75 148.743C80.9256 148.743 83.5 146.192 83.5 143.044C83.5 139.897 80.9256 137.345 77.75 137.345C74.5744 137.345 72 139.897 72 143.044C72 146.192 74.5744 148.743 77.75 148.743Z"
          fill="white"
        />
        <path
          d="M95 161.628C98.0376 161.628 100.5 159.188 100.5 156.177C100.5 153.166 98.0376 150.726 95 150.726C91.9624 150.726 89.5 153.166 89.5 156.177C89.5 159.188 91.9624 161.628 95 161.628Z"
          fill="white"
        />
        <path
          d="M78 176C80.7614 176 83 173.781 83 171.044C83 168.307 80.7614 166.088 78 166.088C75.2386 166.088 73 168.307 73 171.044C73 173.781 75.2386 176 78 176Z"
          fill="white"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="880 136.567 21.27 41.433"
      width="21.27"
      height="41.433"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="agentos-mark-a"
          x1="892.196"
          y1="139.142"
          x2="892.196"
          y2="153.238"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#5166ED" />
          <stop offset="1" stopColor="#041127" />
        </linearGradient>
        <linearGradient
          id="agentos-mark-b"
          x1="892.396"
          y1="161.9"
          x2="891.571"
          y2="175.972"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#5166ED" />
          <stop offset="1" stopColor="#041127" />
        </linearGradient>
        <linearGradient
          id="agentos-mark-c"
          x1="889.385"
          y1="152.984"
          x2="892.295"
          y2="163.793"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#3C4FB7" />
          <stop offset="1" stopColor="#101F47" />
        </linearGradient>
      </defs>
      <path
        d="M885.089 151.559L896.192 140.021C896.686 139.507 897.471 139.406 898.08 139.776C898.96 140.312 899.065 141.548 898.288 142.224L886.212 152.739C885.889 153.02 885.403 153.003 885.1 152.701C884.786 152.387 884.781 151.879 885.089 151.559Z"
        fill="url(#agentos-mark-a)"
      />
      <path
        d="M884.575 173.879L896.334 163.011C896.857 162.527 897.647 162.472 898.233 162.878C899.08 163.464 899.112 164.704 898.297 165.333L885.626 175.123C885.287 175.385 884.803 175.339 884.519 175.019C884.224 174.688 884.248 174.181 884.575 173.879Z"
        fill="url(#agentos-mark-b)"
      />
      <path
        d="M885.703 154.394L895.951 160.035C896.407 160.287 896.628 160.821 896.482 161.321C896.272 162.043 895.42 162.352 894.795 161.933L885.084 155.41C884.824 155.236 884.744 154.89 884.9 154.619C885.062 154.338 885.419 154.238 885.703 154.394Z"
        fill="url(#agentos-mark-c)"
      />
      <circle cx="896.867" cy="140.967" r="4.39997" fill="#5166ED" />
      <circle cx="884.217" cy="153.617" r="4.21664" fill="#5166ED" />
      <circle cx="896.866" cy="163.333" r="4.03331" fill="#5166ED" />
      <circle cx="884.4" cy="174.333" r="3.66665" fill="#5166ED" />
    </svg>
  );
}
