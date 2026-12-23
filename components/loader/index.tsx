import { useId } from "react";

const PIN =
  "M33.39 99.7C32.06 97.97 29.95 95.33 27.08 91.77C22.83 86.51 19.68 82.5 17.62 79.73C14.12 75.04 11.23 70.68 8.94 66.67C2.98 56.26 0 46.19 0 36.48C0 31.54.96 26.8 2.87 22.28C4.72 17.91 7.32 14.05 10.69 10.68C14.05 7.32 17.92 4.71 22.28 2.87C26.8.95 31.54 0 36.49 0C41.43 0 46.16.95 50.69 2.87C55.05 4.71 58.92 7.32 62.28 10.68C65.65 14.05 68.25 17.91 70.1 22.28C72.01 26.8 72.97 31.54 72.97 36.48C72.97 46.19 69.99 56.26 64.03 66.67C61.74 70.68 58.85 75.04 55.35 79.73C53.29 82.5 50.14 86.51 45.89 91.77C43.02 95.33 40.91 97.97 39.57 99.7C39.26 100.11 38.88 100.45 38.42 100.7C37.97 100.96 37.49 101.12 36.98 101.19C36.47 101.25 35.96 101.22 35.46 101.08C34.96 100.95 34.5 100.72 34.09 100.41C33.83 100.2 33.6 99.97 33.39 99.7ZM36.49 91.01C37.45 89.8 38.56 88.42 39.81 86.86C44 81.68 47.08 77.75 49.08 75.06C52.39 70.62 55.11 66.53 57.25 62.79C62.52 53.58 65.16 44.81 65.16 36.48C65.16 32.59 64.4 28.87 62.9 25.32C61.45 21.89 59.4 18.85 56.76 16.21C54.11 13.56 51.07 11.52 47.64 10.06C44.09 8.56 40.37 7.81 36.49 7.81C32.59 7.81 28.88 8.56 25.32 10.06C21.9 11.52 18.86 13.56 16.21 16.21C13.57 18.85 11.52 21.89 10.06 25.32C8.56 28.87 7.81 32.59 7.81 36.48C7.81 44.81 10.45 53.58 15.72 62.79C17.85 66.53 20.57 70.62 23.89 75.06C25.88 77.75 28.97 81.68 33.16 86.86C34.41 88.42 35.52 89.8 36.49 91.01Z";
const A =
  "M37.02 16.65L51.99 54.88C52.13 55.25 52.01 55.5 51.66 55.64C51.59 55.67 51.52 55.68 51.44 55.68L43.73 55.68C43.47 55.68 43.29 55.55 43.19 55.31L36.49 38.17L29.78 55.31C29.68 55.55 29.5 55.68 29.23 55.68L21.52 55.68C21.14 55.68 20.94 55.48 20.94 55.1C20.94 55.02 20.96 54.95 20.98 54.88L35.94 16.65C36.02 16.48 36.11 16.36 36.24 16.31C36.36 16.25 36.52 16.25 36.7 16.33C36.85 16.39 36.96 16.5 37.02 16.65Z";
const LOOP =
  "M36.49 97.1L42.85 89.3C47 84.1 50.1 80.2 52.2 77.4C55.6 72.8 58.5 68.5 60.64 64.73C66.25 54.9 69.07 45.5 69.07 36.48A32.58 32.58 0 0 0 36.49 3.9A32.58 32.58 0 0 0 3.91 36.48C3.91 45.5 6.73 54.9 12.34 64.73C14.48 68.5 17.38 72.8 20.78 77.4C22.88 80.2 25.98 84.1 30.13 89.3Z";
const RIGHT =
  "M36.49 97.1L42.85 89.3C47 84.1 50.1 80.2 52.2 77.4C55.6 72.8 58.5 68.5 60.64 64.73C66.25 54.9 69.07 45.5 69.07 36.48A32.58 32.58 0 0 0 36.49 3.9";
const LEFT =
  "M36.49 97.1L30.13 89.3C25.98 84.1 22.88 80.2 20.78 77.4C17.38 72.8 14.48 68.5 12.34 64.73C6.73 54.9 3.91 45.5 3.91 36.48A32.58 32.58 0 0 1 36.49 3.9";
const BLEND =
  "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQIAHAAcAAD/2wBDAAQDAwMDAgQDAwMEBAQFBgoGBgUFBgwICQcKDgwPDg4MDQ0PERYTDxAVEQ0NExoTFRcYGRkZDxIbHRsYHRYYGRj/2wBDAQQEBAYFBgsGBgsYEA0QGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBgYGBj/wAARCACBAF0DASIAAhEBAxEB/8QAGwAAAQUBAQAAAAAAAAAAAAAAAwACBAUGAQf/xAAqEAABAwQBAgUFAQEAAAAAAAAAAQIEAxEhMQUiwTJBUWKBEhMjYXFCgv/EABwBAAIDAQEBAQAAAAAAAAAAAAQFAQYHAwgJAv/EACMRAAICAgICAwEBAQAAAAAAAAABAgQDBREhIjESMkETFWH/2gAMAwEAAhEDEQA/APA57PEZidT2bKdR8WDNzaG8Gh2sZn2vymTqts5UIr27LWVQVHKtiA5uxNKPBZ8U+VyQXM2BWmlyc6mD+2cXEIUiO1lg9No5tMKxliVEhyHU0sT4jLvItNiqti3hUNYO+KPLBM81GLLaBT1g2HC0/wAdX/nuZyDR1g13DUvx1ceTe47wQ8Sq3MqcgU2PvBnpkbeDbzI28FFKibwG2MIrpWuDDS4u8FPWiq1VshtpMPeCorwr3wJc1ctFW50ZV1JUGfb/AEX1SDlcEdYC+gG8LGcbMWiqSmFp0VVcIWTIGfCTKEDOiY4WRK1FIgxYi30XsKHrAaLA9peQ4GsB2DBwKLVvk5CiLjBrOHiWp1Onyb3IsKAuOk1PFQfx1MenccYcfiVqzn5kR5cTeCjkw94NxIio5FVEuU8iFvA5zVytVLnBiJELeCsrQd4NrXg7wV9WDvAqyViwV7/H6Y2pA30gVgfo1r4G+kEnH50COoMYbD/pmqfH50TaHHZ8JoKXHe0nx+M9pCrEyvc/pTReO9peQ+N10lpE4z2l7C4vXSEY8HABmt8ldC43XSabjePtTf0+nclwuLXHSX8OC1jXIqencOhBJCfLnbkY4DUoMqItgwho80WV1Ra9FVWg7wQKkHeDR2QY6ix20Pz8Iz9BELM4mVdA30nGcfnwmmWIxdDqUJt/I5yrIJhfZRUeN9pZxuM10l1QgM87FnHh02i2xlx4hrWjlzFXE4v2l9D4xGpdUsSKFNjEw1CYxcCLPtox9MfV9PKftHadJlNLNQNRal3W/XcDcLQXxfAvlu/zkZQ0H7wYEQ639FYfrYpszb+QyyHLD7HA/BbUv05SxjUTOA9FuRrGB6bbKc7m0UYtJjjWap5JKTRLooTaWEIlJCXTKFstv77NM1Wk5S6JVNbIHa6xFYoVHFMt7nt9l7paHr0H+sJRdl3wRfqC0Fy747in/a8vY6Wg8fRkLCsOsKxpMbJ5a+IOx1rByJcKxoV/oPHH2FUqf9pnGMDMaJrQzGii5teU+zSdPqvXQ+kliUxATGkhjTP9rteOezV9Np+Uuh7UHogmtwduUW3tZSbUTRaWmjGPMkdC0L9XwAuoWh/rPp3F0LmRzXYznRxKD6MvZBWOiN8jlaPAXAmoFY0axAzEBrFstukq88D2NDMagxiB2IVy7caT7Ne0dJPgfTaSGNsgym0L5WM+2lxzk0jYNPRUIfJoVxtxKoy4ibLGkd+oNHXxfHcjXCx1S7/juTifkiMkfBmeEgrp6oJFS+z0G/R89I+0FYgZiAmWDM/okszabND0UF0GYgdiAWf0PTt6lZ2GR8M2XQY10HYmDomW+lcixZSiWZczZrVSPxxpDFGKo5V3kGqpbYIw2KOXCx9v+O4C+AkdUu/47kY35InIvBkISCEei2fPWPtBWBmCEI7PtmgaT8DMD0xCK3e9M1/RfgdvhEIRS832ZqFb6IGo1dCEDsLiDXwhI+3/AAIRGP7Ez+jP/9k=";

type LoaderProps = {
  /** Height in pixels. The logo should not go below 16. */
  size?: number;
  variant?: "loader" | "splash";
  tone?: "blend" | "white";
  label?: string;
  className?: string;
};

export function ArriveeLoader({
  size = 64,
  variant = "loader",
  tone = "blend",
  label = "Loading",
  className,
}: LoaderProps) {
  const id = "arv" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const white = tone === "white";
  const fill = (clip: string) =>
    white ? (
      <rect
        width="72.97"
        height="101.25"
        fill="#fff"
        clipPath={`url(#${id}-${clip})`}
      />
    ) : (
      <image
        href={BLEND}
        width="72.97"
        height="101.25"
        preserveAspectRatio="none"
        clipPath={`url(#${id}-${clip})`}
      />
    );
  const line = {
    pathLength: 100,
    fill: "none",
    stroke: "#fff",
    strokeWidth: 8.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  const pin = <g mask={`url(#${id}-m)`}>{fill("pin")}</g>;

  return (
    <svg
      viewBox="0 0 72.97 101.25"
      height={size}
      width={(size * 72.97) / 101.25}
      role="status"
      aria-label={label}
      className={className}
    >
      <defs>
        <clipPath id={`${id}-pin`}>
          <path clipRule="evenodd" d={PIN} />
        </clipPath>
        <clipPath id={`${id}-a`}>
          <path d={A} />
        </clipPath>
        <mask
          id={`${id}-m`}
          maskUnits="userSpaceOnUse"
          x="-5"
          y="-5"
          width="83"
          height="112"
        >
          {variant === "loader" ? (
            <path className="arv-run" d={LOOP} {...line} />
          ) : (
            <>
              <path className="arv-side" d={RIGHT} {...line} />
              <path className="arv-side" d={LEFT} {...line} />
            </>
          )}
        </mask>
      </defs>
      {variant === "loader" ? (
        <g className="arv-still">
          <path
            d={PIN}
            fillRule="evenodd"
            fill={white ? "#fff" : "currentColor"}
            fillOpacity={white ? 0.22 : 0.12}
          />
          {pin}
          {fill("a")}
        </g>
      ) : (
        <g className="arv-all">
          {pin}
          <g className="arv-a">{fill("a")}</g>
        </g>
      )}
    </svg>
  );
}

export function ArriveeSpinner({
  size = 18,
  label = "Loading",
  className,
}: Pick<LoaderProps, "size" | "label" | "className">) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      role="status"
      aria-label={label}
      className={className}
    >
      <circle
        cx="12"
        cy="12"
        r="9.5"
        stroke="currentColor"
        strokeOpacity=".22"
        strokeWidth="3"
      />
      <path
        className="arv-spin"
        d="M12 2.5A9.5 9.5 0 0 1 21.5 12"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Fills the screen, or with isFullScreen={false} the page content. Appears after 150 ms, so quick loads do not flash. */
export function ArriveePageLoader({
  isFullScreen = true,
}: {
  isFullScreen?: boolean;
}) {
  return (
    <div
      className={`arv-page grid place-items-center ${isFullScreen ? "fixed inset-0 z-50 bg-background" : "min-h-[60svh]"}`}
    >
      <ArriveeLoader size={isFullScreen ? 96 : 72} />
    </div>
  );
}

export default ArriveeLoader;
