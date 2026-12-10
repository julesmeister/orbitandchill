import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * The birth form keeps the date and the time as separate strings and takes one field per call.
 * A picker changes several fields at once, so the changes are applied one per render: each call
 * then runs with the state the previous call produced, whether or not the parent uses functional
 * state updates.
 */
export function useSequentialChanges<F extends string>(apply: (field: F, value: string) => void) {
  const queue = useRef<Array<{ field: F; value: string }>>([]);
  const applyRef = useRef(apply);
  const [, setTick] = useState(0);

  useLayoutEffect(() => {
    applyRef.current = apply;
  });

  useEffect(() => {
    const next = queue.current.shift();
    if (!next) return;
    applyRef.current(next.field, next.value);
    setTick((t) => t + 1);
  });

  return (changes: Array<{ field: F; value: string }>) => {
    if (changes.length === 0) return;
    queue.current = changes;
    setTick((t) => t + 1);
  };
}
