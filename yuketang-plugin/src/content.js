(function () {
  "use strict";

  const API = {
    structure: "/api/v3/lesson-summary/query-lecture-note",
    detail: "/api/v3/lesson-summary/query-lecture-note-detail"
  };

  const ROOT_ID = "ykt-lecture-notes-exporter";

  const TEXT = {
    fallbackTitle: "\u96e8\u8bfe\u5802\u8bb2\u7a3f",
    replayPart: "\u56de\u653e\u6bb5\u843d",
    currentLoadedNotes: "\u5f53\u524d\u5df2\u52a0\u8f7d\u8bb2\u7a3f",
    source: "\u6765\u6e90",
    extractedAt: "\u63d0\u53d6\u65f6\u95f4",
    method: "\u63d0\u53d6\u65b9\u5f0f",
    apiMethod: "\u63a5\u53e3\u5168\u91cf\u63d0\u53d6",
    domMethod: "DOM \u964d\u7ea7\u63d0\u53d6",
    domWarning: "\u63a5\u53e3\u63d0\u53d6\u5931\u8d25\uff0c\u5df2\u964d\u7ea7\u4e3a\u5f53\u524d DOM \u63d0\u53d6\uff1b\u53ef\u80fd\u53ea\u5305\u542b\u5f53\u524d\u5df2\u52a0\u8f7d\u6bb5\u843d\u3002",
    button: "\u4e0b\u8f7d\u8bb2\u7a3f MD",
    extracting: "\u6b63\u5728\u63d0\u53d6\u8bb2\u7a3f...",
    noWrapper: "\u5f53\u524d\u9875\u9762\u6ca1\u6709\u627e\u5230\u8bb2\u7a3f DOM\uff0c\u8bf7\u5148\u6253\u5f00\u8bb2\u7a3f\u9875",
    noDomNotes: "\u5f53\u524d\u8bb2\u7a3f DOM \u4e2d\u6ca1\u6709\u53ef\u5bfc\u51fa\u7684\u6bb5\u843d",
    noParts: "\u63a5\u53e3\u6ca1\u6709\u8fd4\u56de\u56de\u653e\u6bb5\u843d",
    noApiNotes: "\u63a5\u53e3\u8fd4\u56de\u4e86\u56de\u653e\u6bb5\u843d\uff0c\u4f46\u672a\u8fd4\u56de\u4efb\u4f55\u8bb2\u7a3f\u6b63\u6587",
    detailFailed: "\u8bb2\u7a3f\u8be6\u60c5\u63a5\u53e3\u8bf7\u6c42\u5931\u8d25",
    done: "\u5df2\u751f\u6210 {parts} \u4e2a\u56de\u653e\u6bb5\u843d\u3001{notes} \u6761\u8bb2\u7a3f\u7684 Markdown\u3002",
    exportFailed: "\u5bfc\u51fa\u5931\u8d25"
  };

  function getLessonId(url = window.location.href) {
    const mobile = url.match(/\/m\/v2\/lesson\/student\/(\d+)/);
    if (mobile) return mobile[1];

    const report = url.match(/\/v2\/web\/student-lesson-report\/\d+\/(\d+)\/\d+/);
    if (report) return report[1];

    return null;
  }

  function isSupportedPage() {
    return Boolean(getLessonId());
  }

  function unwrapResponse(json) {
    let value = json;
    for (let i = 0; i < 4; i += 1) {
      if (!value || typeof value !== "object") return value;
      if (value.data !== undefined) {
        value = value.data;
        continue;
      }
      if (value.value !== undefined) {
        value = value.value;
        continue;
      }
      return value;
    }
    return value;
  }

  async function fetchJson(path, params) {
    const url = new URL(path, window.location.origin);
    Object.entries(params || {}).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });

    const response = await fetch(url.toString(), {
      credentials: "include",
      headers: {
        "Accept": "application/json, text/plain, */*",
        "X-Requested-With": "XMLHttpRequest",
        "xtbz": "ykt"
      }
    });

    if (!response.ok) {
      throw new Error(`API HTTP ${response.status}`);
    }

    const json = await response.json();
    if (json && json.code !== undefined && Number(json.code) !== 0 && json.success !== true) {
      throw new Error(json.msg || json.message || `API code=${json.code}`);
    }
    return unwrapResponse(json);
  }

  function normalizeParts(structure) {
    const data = unwrapResponse(structure);
    const list = firstArray(data, ["list", "parts", "replays", "liveList"]);
    return {
      taskStatus: data?.taskStatus,
      parts: list.map((item, index) => ({
        index,
        liveId: item.liveId ?? item.live_id ?? item.id,
        duration: Number(item.duration || item.videoDuration || item.liveDuration || 0),
        title: item.title || item.name || `${TEXT.replayPart} ${index + 1}`,
        raw: item
      })).filter((item) => item.liveId !== undefined && item.liveId !== null)
    };
  }

  function firstArray(value, keys) {
    if (Array.isArray(value)) return value;
    if (!value || typeof value !== "object") return [];
    for (const key of keys) {
      if (Array.isArray(value[key])) return value[key];
    }
    return [];
  }

  function normalizeNotes(detail) {
    const data = unwrapResponse(detail);
    let notes = firstArray(data, [
      "notes",
      "list",
      "noteList",
      "lectureNotes",
      "lectureNoteList",
      "paragraphs",
      "segments"
    ]);
    if (!notes.length) {
      notes = findTextArray(data);
    }

    return notes.map((note) => ({
      id: note.id ?? note.noteId ?? note.lectureNoteId,
      startTime: Number(note.startTime ?? note.start_time ?? note.time ?? note.beginTime ?? 0),
      text: String(
        note.formalParagraphText ??
        note.paragraphText ??
        note.noteText ??
        note.content ??
        note.text ??
        ""
      ).trim()
    })).filter((note) => note.text);
  }

  function findTextArray(value, depth = 0) {
    if (!value || depth > 5) return [];
    if (Array.isArray(value)) {
      const textLikeCount = value.filter((item) => {
        if (!item || typeof item !== "object") return false;
        return [
          item.formalParagraphText,
          item.paragraphText,
          item.noteText,
          item.content,
          item.text
        ].some((text) => typeof text === "string" && text.trim());
      }).length;
      if (textLikeCount > 0) return value;
      for (const item of value) {
        const found = findTextArray(item, depth + 1);
        if (found.length) return found;
      }
      return [];
    }

    if (typeof value === "object") {
      for (const child of Object.values(value)) {
        const found = findTextArray(child, depth + 1);
        if (found.length) return found;
      }
    }

    return [];
  }

  function getReplaySourceCandidates() {
    const values = [];

    for (const key of ["content-index-data", "stu-index-data"]) {
      try {
        const raw = sessionStorage.getItem(key);
        const replaySource = raw ? JSON.parse(raw)?.replays?.replaySource : undefined;
        if (replaySource !== undefined && replaySource !== null) values.push(replaySource);
      } catch (error) {
        // Ignore malformed page state and continue with generic candidates.
      }
    }

    values.push(-1, 0, 1, 2, 3, 4);
    return Array.from(new Set(values.map((item) => String(item)))).map((item) => Number(item));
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

  function getPageTitle() {
    const candidates = [
      document.querySelector("h1")?.innerText,
      document.querySelector("h2")?.innerText,
      document.querySelector(".lesson-title")?.innerText,
      document.title
    ];
    return candidates.map((item) => (item || "").trim()).find(Boolean) || TEXT.fallbackTitle;
  }

  async function extractFromApi(lessonId) {
    const structure = normalizeParts(await fetchJson(API.structure, { lesson_id: lessonId }));
    if (structure.taskStatus !== undefined && Number(structure.taskStatus) !== 100) {
      throw new Error(`taskStatus=${structure.taskStatus}`);
    }
    if (!structure.parts.length) {
      throw new Error(TEXT.noParts);
    }

    const parts = [];
    let offset = 0;
    for (const part of structure.parts) {
      const detail = await fetchNoteDetail(part.liveId, lessonId);
      const notes = normalizeNotes(detail);
      parts.push({
        title: part.title || `${TEXT.replayPart} ${part.index + 1}`,
        index: part.index,
        duration: part.duration,
        notes: notes.map((note) => ({
          id: note.id,
          startTime: note.startTime + offset,
          text: note.text
        }))
      });
      offset += part.duration || 0;
    }

    const noteCount = parts.reduce((sum, part) => sum + part.notes.length, 0);
    if (noteCount === 0) {
      throw new Error(TEXT.noApiNotes);
    }

    return {
      source: "api",
      title: getPageTitle(),
      lessonId,
      parts
    };
  }

  async function fetchNoteDetail(liveId, lessonId) {
    const attempts = [];
    for (const replaySource of getReplaySourceCandidates()) {
      attempts.push({ liveId, lesson_id: lessonId, replaySource });
    }
    attempts.push({ liveId, lesson_id: lessonId });
    attempts.push({ live_id: liveId, lesson_id: lessonId });

    let lastError;
    let bestEmptyDetail = null;

    for (const params of attempts) {
      try {
        const detail = await fetchJson(API.detail, params);
        const notes = normalizeNotes(detail);
        if (notes.length > 0) return detail;
        bestEmptyDetail = bestEmptyDetail || detail;
      } catch (error) {
        lastError = error;
      }
    }

    if (bestEmptyDetail) return bestEmptyDetail;
    throw lastError || new Error(TEXT.detailFailed);
  }

  function extractFromDom(lessonId) {
    const wrapper = findLectureNotesWrapper();
    if (!wrapper) {
      throw new Error(TEXT.noWrapper);
    }

    const heading = wrapper.querySelector("h1,h2,h3,h4,h5")?.innerText?.trim() || TEXT.currentLoadedNotes;
    const items = Array.from(wrapper.querySelectorAll("li.note-item"));
    const notes = items.map((item) => {
      const timeText = item.querySelector(".time")?.innerText?.trim() || "";
      const text = item.querySelector("p.text")?.innerText?.trim() || "";
      return { timeText, text };
    }).filter((note) => note.text);

    if (!notes.length) {
      throw new Error(TEXT.noDomNotes);
    }

    return {
      source: "dom",
      title: getPageTitle(),
      lessonId,
      warning: TEXT.domWarning,
      parts: [{
        title: heading,
        index: 0,
        notes: notes.map((note) => ({
          startTime: note.timeText,
          text: note.text
        }))
      }]
    };
  }

  function findLectureNotesWrapper() {
    const wrapper = document.querySelector(".lecture-notes-cmp-wrapper");
    if (wrapper) return wrapper;

    for (const frame of Array.from(document.querySelectorAll("iframe"))) {
      try {
        const frameWrapper = frame.contentDocument?.querySelector(".lecture-notes-cmp-wrapper");
        if (frameWrapper) return frameWrapper;
      } catch (error) {
        // Cross-origin frames are expected on some deployments.
      }
    }

    return null;
  }

  function buildMarkdown(result) {
    const lines = [];
    lines.push(`# ${result.title}`);
    lines.push("");
    lines.push(`${TEXT.source}：${window.location.href}`);
    lines.push(`Lesson ID：${result.lessonId}`);
    lines.push(`${TEXT.extractedAt}：${new Date().toLocaleString()}`);
    lines.push(`${TEXT.method}：${result.source === "api" ? TEXT.apiMethod : TEXT.domMethod}`);
    if (result.warning) {
      lines.push("");
      lines.push(`> ${result.warning}`);
    }
    lines.push("");

    result.parts.forEach((part, index) => {
      lines.push(`## ${part.title || `${TEXT.replayPart} ${index + 1}`}`);
      lines.push("");
      part.notes.forEach((note) => {
        const time = typeof note.startTime === "string" ? note.startTime : formatTime(note.startTime);
        lines.push(`[${time}] ${note.text}`);
        lines.push("");
      });
    });

    return lines.join("\n").replace(/\n{3,}/g, "\n\n");
  }

  function downloadMarkdown(markdown, result) {
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${sanitizeFilename(`${result.title}-${result.lessonId}`)}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function ensureWidget() {
    if (!isSupportedPage() || document.getElementById(ROOT_ID)) return;

    const root = document.createElement("div");
    root.id = ROOT_ID;
    root.className = "ykt-exporter";
    root.innerHTML = `
      <div class="ykt-exporter__status" role="status"></div>
      <button class="ykt-exporter__button" type="button">${TEXT.button}</button>
    `;
    document.documentElement.appendChild(root);

    const status = root.querySelector(".ykt-exporter__status");
    const button = root.querySelector(".ykt-exporter__button");

    function setStatus(message) {
      status.textContent = message || "";
    }

    button.addEventListener("click", async () => {
      const lessonId = getLessonId();
      button.disabled = true;
      setStatus(TEXT.extracting);
      try {
        let result;
        try {
          result = await extractFromApi(lessonId);
        } catch (apiError) {
          console.warn("[Yuketang Exporter] API extraction failed, falling back to DOM.", apiError);
          result = extractFromDom(lessonId);
        }
        const markdown = buildMarkdown(result);
        downloadMarkdown(markdown, result);
        const noteCount = result.parts.reduce((sum, part) => sum + part.notes.length, 0);
        setStatus(result.warning || TEXT.done.replace("{parts}", result.parts.length).replace("{notes}", noteCount));
      } catch (error) {
        console.error("[Yuketang Exporter] Export failed.", error);
        setStatus(error.message || TEXT.exportFailed);
      } finally {
        button.disabled = false;
      }
    });
  }

  ensureWidget();
})();
