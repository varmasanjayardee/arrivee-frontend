import { useEffect, useState } from "react";

// The time now, moving on its own so clocks and waiting times keep counting.
export function useNow(interval = 30 * 1000) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(timer);
  }, [interval]);

  return now;
}
