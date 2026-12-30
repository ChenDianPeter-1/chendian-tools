const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
const content = fs.readFileSync(path.join(root, "src", "content.js"), "utf8");

new Function(content);

function getLessonId(url) {
  const mobile = url.match(/\/m\/v2\/lesson\/student\/(\d+)/);
  if (mobile) return mobile[1];

  const report = url.match(/\/v2\/web\/student-lesson-report\/\d+\/(\d+)\/\d+/);
  if (report) return report[1];

  return null;
}

function formatTime(milliseconds) {
  const totalSeconds = Math.max(0, Math.floor(Number(milliseconds || 0) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");
  if (hours > 0) return `${String(hours).padStart(2, "0")}:${mm}:${ss}`;
  return `${mm}:${ss}`;
}

function sanitizeFilename(name) {
  return String(name || "yuketang-lecture-notes")
    .replace(/[\\/:*?"<>|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120) || "yuketang-lecture-notes";
}

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label}: expected ${expected}, got ${actual}`);
  }
}

assertEqual(manifest.manifest_version, 3, "manifest version");
assertEqual(
  getLessonId("https://www.yuketang.cn/v2/web/student-lesson-report/101/202/303"),
  "202",
  "desktop lesson id"
);
assertEqual(
  getLessonId("https://www.yuketang.cn/m/v2/lesson/student/202/lecture-notes"),
  "202",
  "mobile lesson id"
);
assertEqual(formatTime(3000), "00:03", "short time");
assertEqual(formatTime(2475000), "41:15", "minute time");
assertEqual(formatTime(3675000), "01:01:15", "hour time");
assertEqual(sanitizeFilename('A/B:C*D?E"F<G>H|I'), "A B C D E F G H I", "filename");

for (const needle of [
  "/api/v3/lesson-summary/query-lecture-note",
  "/api/v3/lesson-summary/query-lecture-note-detail",
  ".lecture-notes-cmp-wrapper",
  "getReplaySourceCandidates",
  "TEXT.noApiNotes",
  "TEXT.button"
]) {
  if (!content.includes(needle)) {
    throw new Error(`content.js missing ${needle}`);
  }
}

console.log("smoke tests passed");
