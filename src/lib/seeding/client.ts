/* eslint-disable @typescript-eslint/no-unused-vars */
"use client";

import { useAdminStore } from "@/store/adminStore";

/**
 * POSTs to an NDJSON endpoint and calls `onEvent` for every line as it arrives.
 * Sends the admin session token; throws with the server's message on non-2xx.
 */
export async function streamNdjson<T = Record<string, unknown>>(
  url: string,
  body: unknown,
  onEvent: (event: T) => void,
  signal?: AbortSignal,
): Promise<void> {
  const token = useAdminStore.getState().authToken;
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok || !response.body) {
    let message = `Request failed (${response.status})`;
    try {
      const json = await response.json();
      message = json.error || message;
    } catch {
      /* not JSON */
    }
    throw new Error(response.status === 401 ? `${message}. Sign in to the admin dashboard again.` : message);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let newline = buffer.indexOf("\n");
    while (newline !== -1) {
      const line = buffer.slice(0, newline).trim();
      buffer = buffer.slice(newline + 1);
      if (line) onEvent(JSON.parse(line) as T);
      newline = buffer.indexOf("\n");
    }
  }
  const rest = buffer.trim();
  if (rest) onEvent(JSON.parse(rest) as T);
}
