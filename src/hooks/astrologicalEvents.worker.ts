/* eslint-disable @typescript-eslint/no-unused-vars */
/// <reference lib="webworker" />
import { scanAstrologicalEvents } from '@/utils/astrological/eventScan';

const worker = self as unknown as DedicatedWorkerGlobalScope;

worker.addEventListener('message', async ({ data }: MessageEvent<{ latitude?: number; longitude?: number }>) => {
  try {
    const events = await scanAstrologicalEvents(data, (partial) => {
      worker.postMessage({ type: 'progress', events: partial });
    });
    worker.postMessage({ type: 'complete', events });
  } catch (error) {
    console.error('Astrological event scan failed:', error);
    worker.postMessage({ type: 'error', message: 'Unable to calculate all events. Please try again.' });
  }
});
