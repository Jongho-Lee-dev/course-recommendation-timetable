import { useEffect, useState } from "react";
import {
  getRegistrationSummary,
  REGISTRATION_REFRESH_MS,
  registrationClosedMessage,
  useRegistrationStore,
} from "../store/registrationStore";

export function useRegistrationStatus() {
  const preview = useRegistrationStore((state) => state.preview);
  const offset = useRegistrationStore((state) => state.offset);
  const loaded = useRegistrationStore((state) => state.loaded);
  const error = useRegistrationStore((state) => state.error);
  const updatedAt = useRegistrationStore((state) => state.updatedAt);
  const [tick, setTick] = useState(() => Date.now());
  const now = Math.max(tick, updatedAt) + offset;
  const summary = getRegistrationSummary(preview, now);

  useEffect(() => {
    const load = useRegistrationStore.getState().load;
    void load();
    const refresh = () => {
      if (!document.hidden) void load(true);
    };
    const timer = window.setInterval(refresh, REGISTRATION_REFRESH_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  useEffect(() => {
    if (summary.status !== "scheduled" && summary.status !== "open") return;
    const timer = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [summary.status]);

  return {
    preview,
    loaded,
    error,
    ...summary,
    canEnroll: loaded && !error && summary.status === "open",
    closedMessage:
      error ??
      (loaded
        ? registrationClosedMessage(summary.status, preview)
        : "수강신청 기간을 확인하는 중입니다."),
  };
}
