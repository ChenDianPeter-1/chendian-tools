# Yuketang Lecture Notes API Research

## Page Routes

Desktop lesson report:

```text
https://www.yuketang.cn/v2/web/student-lesson-report/{courseId}/{lessonId}/{reportId}
```

Mobile lesson page:

```text
https://www.yuketang.cn/m/v2/lesson/student/{lessonId}
```

Mobile lecture-notes page:

```text
https://www.yuketang.cn/m/v2/lesson/student/{lessonId}/lecture-notes
```

The desktop page embeds the mobile lesson page in an iframe. The middle ID in
the desktop report URL is the `lessonId`.

## Frontend Evidence

The mobile router maps `lecture-notes` to chunk `84463.a30cb669.js`.

In that chunk, the lecture-notes component uses:

```js
API.lessonSummary.get_lecture_notes
```

The API constants in `mobile.87b21f7a.js` map the relevant fields to:

```js
get_notes_structure: "/api/v3/lesson-summary/query-lecture-note"
get_lecture_notes: "/api/v3/lesson-summary/query-lecture-note-detail"
update_lecture_notes: "/api/v3/lesson-summary/batch-update-lecture-note"
```

Only the first two read APIs are used by this extension.

## Structure API

```text
GET /api/v3/lesson-summary/query-lecture-note?lesson_id={lessonId}
```

Expected useful fields:

```js
{
  taskStatus: 100,
  list: [
    {
      liveId: "...",
      duration: 2475000,
      hiddenStatus: 0
    }
  ]
}
```

`taskStatus === 100` means the lecture notes are generated. `list` is the
playback part list. Each item supplies `liveId` for the detail API and
`duration` for calculating global timestamps across parts.

## Detail API

```text
GET /api/v3/lesson-summary/query-lecture-note-detail?liveId={liveId}&lesson_id={lessonId}&replaySource=-1
```

The frontend calls it with:

```js
{
  liveId,
  lesson_id,
  replaySource
}
```

Expected useful fields:

```js
{
  notes: [
    {
      id: "...",
      startTime: 3000,
      formalParagraphText: "好，我们接着来看..."
    }
  ]
}
```

`startTime` is in milliseconds relative to the playback part. The page adds the
sum of previous part durations before displaying the final timestamp.

## Verification Limits

Opening the API URL directly in Chrome during research was blocked by the
browser with `net::ERR_BLOCKED_BY_CLIENT`. Static frontend evidence was still
enough to identify the read endpoints and field names. The extension therefore
uses the API first and falls back to DOM extraction if the API is blocked,
unauthorized, or changed.
