import http from "k6/http";
import { check, sleep } from "k6";
import { Rate, Trend } from "k6/metrics";

const BASE_URL = (__ENV.BASE_URL || "http://127.0.0.1:8000").replace(
  /\/+$/,
  "",
);
const VUS = Number(__ENV.VUS || 200);
if (!Number.isSafeInteger(VUS) || VUS < 1) {
  throw new Error(
    "VUS must be a positive integer (for example: 50, 100, 300, 500)",
  );
}

const errorRate = new Rate("errors");
const coursesTrend = new Trend("courses_duration", true);

export const options = {
  scenarios: {
    lookup: {
      executor: "constant-vus",
      vus: VUS,
      duration: "3m",
      gracefulStop: "30s",
    },
  },
  tags: { test_users: String(VUS), variant: __ENV.VARIANT || "baseline" },
  thresholds: {
    http_req_duration: ["p(95)<2000"],
    errors: ["rate<0.05"],
    http_req_failed: ["rate<0.05"],
  },
};

export default function () {
  const health = http.get(`${BASE_URL}/api/health`);
  const healthOk = check(health, { "health 200": (r) => r.status === 200 });

  const courses = http.get(`${BASE_URL}/api/courses`);
  coursesTrend.add(courses.timings.duration);
  const coursesOk = check(courses, {
    "courses 200": (r) => r.status === 200,
    "courses is array": (r) => {
      try {
        return Array.isArray(r.json());
      } catch (e) {
        return false;
      }
    },
  });

  errorRate.add(!healthOk);
  errorRate.add(!coursesOk);

  sleep(1);
}
