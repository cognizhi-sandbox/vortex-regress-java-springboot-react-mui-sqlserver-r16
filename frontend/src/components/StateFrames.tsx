import type { ReactNode } from "react";

const notImplemented = (): never => {
  throw new Error("VortexNotImplemented");
};

export function EmptyFrame(_props: { title: string; message: string; action?: ReactNode }) {
  return notImplemented();
}
export function ErrorFrame(_props: { message?: string; onRetry: () => void }) {
  return notImplemented();
}
export function LoadingFrame(_props: { label?: string }) {
  return notImplemented();
}
