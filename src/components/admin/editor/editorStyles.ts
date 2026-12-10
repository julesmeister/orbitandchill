/* eslint-disable @typescript-eslint/no-unused-vars */
import { cx } from "@/utils/cx";

// The repo ships no typography plugin, so rich-text content is styled here with
// semantic tokens; shared by the edit surface and the preview of both editors.
export const EDITOR_CONTENT_CLASS = cx(
  "text-body-regular text-text-primary break-words",
  "[&_p]:my-3 [&_p:first-child]:mt-0",
  "[&_h1]:mt-6 [&_h1]:mb-3 [&_h1]:text-title-1-semibold [&_h1]:text-text-primary",
  "[&_h2]:mt-5 [&_h2]:mb-2 [&_h2]:text-title-2-semibold [&_h2]:text-text-primary",
  "[&_h3]:mt-4 [&_h3]:mb-2 [&_h3]:text-title-3-semibold [&_h3]:text-text-primary",
  "[&_strong]:font-semibold [&_em]:italic [&_s]:line-through",
  "[&_a]:text-accent-600 [&_a]:underline [&_a]:underline-offset-2",
  "[&_blockquote]:my-4 [&_blockquote]:border-s-4 [&_blockquote]:border-separator-border-strong [&_blockquote]:ps-4 [&_blockquote]:italic [&_blockquote]:text-text-secondary",
  "[&_ul]:my-3 [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:ps-6 [&_li]:my-1",
  "[&_code]:rounded-md [&_code]:bg-background-tertiary-default [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-body-2-regular",
  "[&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-background-tertiary-default [&_pre]:p-4 [&_pre_code]:bg-transparent [&_pre_code]:p-0",
  "[&_mark]:rounded-sm [&_mark]:bg-status-yellow-background [&_mark]:px-0.5 [&_mark]:text-status-yellow-text",
  "[&_img]:mx-auto [&_img]:block [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-xl [&_img]:border [&_img]:border-separator-border",
  "[&_hr]:my-6 [&_hr]:border-separator-border",
);

export const EDITOR_SURFACE_CLASS = "min-h-[300px] p-3 outline-none sm:min-h-[400px] sm:p-6";
