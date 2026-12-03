import http from "k6/http";
import { check, sleep } from "k6";
import { Trend } from "k6/metrics";

const BASE_URL = __ENV.BASE_URL || "http://127.0.0.1:8000";
const PEAK = Number(__ENV.PEAK || 2000);
const POLL_SECONDS = Number(__ENV.POLL_SECONDS || 5);

const coursesTrend = new Trend("courses_duration", true);

export const options = {
  stages: [
    { duration: "10s", target: Math.round(PEAK * 0.1) },
    { duration: "10s", target: Math.round(PEAK * 0.25) },
    { duration: "20s", target: Math.round(PEAK * 0.5) },
    { duration: "20s", target: PEAK },
    { duration: "20s", target: PEAK },
    { duration: "10s", target: 0 },
  ],
  thresholds: {
    http_req_duration: [
      { threshold: "p(95)<2000", abortOnFail: true, delayAbortEval: "20s" },
    ],
    http_req_failed: [
      { threshold: "rate<0.05", abortOnFail: true, delayAbortEval: "20s" },
    ],
  },
};

export default function () {
  if (__ITER === 0) sleep(Math.random() * POLL_SECONDS);

  const res = http.get(`${BASE_URL}/api/courses`, {
    timeout: "30s",
    tags: { name: "courses" },
  });
  coursesTrend.add(res.timings.duration);
  check(res, {
    "courses 200": (r) => r.status === 200,
    "courses is array": (r) => {
      try {
        return Array.isArray(r.json());
      } catch (e) {
        return false;
      }
    },
  });

  sleep(POLL_SECONDS * (0.8 + Math.random() * 0.4));
}
