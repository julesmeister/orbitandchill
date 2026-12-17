/* eslint-disable @typescript-eslint/no-unused-vars */

/**
 * Newline-delimited JSON streaming response. Each `send` flushes one event,
 * so the admin UI can render replies the moment they are accepted.
 */
export function ndjsonResponse(
  request: Request,
  run: (send: (event: unknown) => void, signal: AbortSignal) => Promise<void>,
): Response {
  const encoder = new TextEncoder();
  const controller = new AbortController();
  // The client may disconnect while the route is still preparing (auth, personas, model catalog).
  if (request.signal.aborted) controller.abort();
  else request.signal.addEventListener("abort", () => controller.abort(), { once: true });

  const stream = new ReadableStream<Uint8Array>({
    async start(streamController) {
      let open = true;
      const send = (event: unknown) => {
        if (!open) return;
        try {
          streamController.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          open = false;
        }
      };
      try {
        await run(send, controller.signal);
      } catch (error) {
        send({ type: "error", error: (error as Error).message });
      } finally {
        open = false;
        try {
          streamController.close();
        } catch {
          /* already closed by the client */
        }
      }
    },
    cancel() {
      controller.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
