import Link from "next/link";
import { ArrowRightIcon, HomeIcon } from "@/components/ui/icons";

function NotFoundIllustration() {
  return (
    <svg
      viewBox="0 0 560 460"
      role="img"
      aria-labelledby="not-found-illustration-title"
      className="h-auto w-full max-w-[360px] sm:max-w-[430px] lg:max-w-[500px]"
    >
      <title id="not-found-illustration-title">
        A recycling bin with misplaced paper and a plastic bottle beside a
        question mark
      </title>

      <circle cx="280" cy="238" r="196" fill="#BBF7D0" opacity="0.55" />
      <circle
        cx="280"
        cy="238"
        r="162"
        fill="none"
        stroke="#166534"
        strokeWidth="2"
        strokeDasharray="4 12"
        strokeLinecap="round"
        opacity="0.25"
      />
      <ellipse cx="280" cy="404" rx="164" ry="20" fill="#052E16" opacity="0.08" />

      <g transform="translate(432 92)">
        <circle
          cx="0"
          cy="0"
          r="34"
          fill="#FFFFFF"
          stroke="#14532D"
          strokeWidth="3"
        />
        <text
          x="0"
          y="14"
          textAnchor="middle"
          fontFamily="var(--font-google-sans), sans-serif"
          fontSize="40"
          fontWeight="700"
          fill="#166534"
        >
          ?
        </text>
      </g>

      <g transform="translate(74 306) rotate(-18)">
        <path
          d="M0 0C22-30 62-34 86-14C64 22 26 30 0 0Z"
          fill="#166534"
          stroke="#14532D"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M11 1C34-5 52-8 72-10"
          fill="none"
          stroke="#BBF7D0"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>

      <g transform="rotate(-10 136 148)">
        <rect
          x="96"
          y="96"
          width="82"
          height="102"
          rx="8"
          fill="#FFFFFF"
          stroke="#14532D"
          strokeWidth="3"
        />
        <path
          d="M152 96L176 120H162Q152 120 152 110Z"
          fill="#BBF7D0"
          stroke="#14532D"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M114 142H158"
          fill="none"
          stroke="#166534"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.3"
        />
        <path
          d="M114 160H148"
          fill="none"
          stroke="#166534"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.3"
        />
        <path
          d="M114 178H136"
          fill="none"
          stroke="#166534"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.3"
        />
      </g>

      <g transform="rotate(10 446 252)">
        <rect
          x="428"
          y="178"
          width="28"
          height="16"
          rx="5"
          fill="#166534"
          stroke="#14532D"
          strokeWidth="3"
        />
        <rect
          x="434"
          y="192"
          width="16"
          height="18"
          fill="#BBF7D0"
          stroke="#14532D"
          strokeWidth="3"
        />
        <path
          d="M432 214Q420 222 420 240V302Q420 320 438 320H454Q472 320 472 302V240Q472 222 460 214Z"
          fill="#BBF7D0"
          stroke="#14532D"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M430 250H462"
          fill="none"
          stroke="#166534"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.35"
        />
        <path
          d="M430 266H454"
          fill="none"
          stroke="#166534"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.35"
        />
      </g>

      <rect
        x="243"
        y="138"
        width="74"
        height="16"
        rx="8"
        fill="#052E16"
      />
      <rect
        x="172"
        y="150"
        width="216"
        height="28"
        rx="10"
        fill="#14532D"
      />
      <path
        d="M190 193H370L352 386Q349 402 333 402H227Q211 402 208 386Z"
        fill="#166534"
        stroke="#14532D"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M190 193H370L367 220H193Z"
        fill="#14532D"
        opacity="0.55"
      />

      <g
        transform="translate(239 254) scale(3.4)"
        fill="none"
        stroke="#BBF7D0"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5" />
        <path d="M11 19h8.203a1.83 1.83 0 0 0 1.556-.89 1.784 1.784 0 0 0 0-1.775l-1.226-2.12" />
        <path d="m14 16-3 3 3 3" />
        <path d="M8.293 13.596 7.196 9.5 3.1 10.598" />
        <path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843" />
        <path d="m13.378 9.633 4.096 1.098 1.097-4.096" />
      </g>

      <g fill="#166534" opacity="0.45">
        <circle cx="78" cy="132" r="5" />
        <circle cx="492" cy="342" r="6" />
        <circle cx="408" cy="70" r="4" />
      </g>
      <g fill="#166534" opacity="0.35">
        <path d="M64 198l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
        <path d="M500 182l2.4 7.2 7.2 2.4-7.2 2.4-2.4 7.2-2.4-7.2-7.2-2.4 7.2-2.4z" />
      </g>
    </svg>
  );
}

export default function NotFound() {
  return (
    <main className="relative flex flex-1 items-center overflow-hidden bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-4 h-80 w-80 rounded-full bg-mint/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-28 bottom-0 h-80 w-80 rounded-full bg-mint/30 blur-3xl"
      />

      <section className="relative mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:px-8">
        <div className="order-1 text-center lg:text-left">
          <p className="font-heading text-[clamp(5.5rem,16vw,9rem)] font-bold leading-none tracking-[-0.05em] text-midnight">
            4<span className="text-forest">0</span>4
          </p>

          <h1 className="mt-4 font-heading text-3xl font-bold tracking-tight text-midnight sm:text-4xl lg:text-5xl">
            Oops! Page Not Found
          </h1>

          <p className="mx-auto mt-5 max-w-xl font-sans text-base leading-7 text-ink/75 sm:text-lg sm:leading-8 lg:mx-0">
            The page you&apos;re looking for doesn&apos;t exist, may have been
            moved, or is temporarily unavailable. Let&apos;s get you back on
            track!
          </p>

          <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center lg:justify-start">
            <Link
              href="/"
              className="inline-flex h-11 w-full items-center justify-center rounded-md bg-forest px-6 font-heading text-sm font-semibold text-white transition-colors duration-200 hover:bg-deep-green focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:w-auto"
            >
              <HomeIcon className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
            <Link
              href="/services"
              className="inline-flex h-11 w-full items-center justify-center rounded-md border border-forest/30 bg-white px-6 font-heading text-sm font-semibold text-deep-green transition-colors duration-200 hover:border-forest/60 hover:bg-mint/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 focus-visible:ring-offset-surface sm:w-auto"
            >
              Explore Services
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="order-2 flex justify-center">
          <NotFoundIllustration />
        </div>
      </section>
    </main>
  );
}
