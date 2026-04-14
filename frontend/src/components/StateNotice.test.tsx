import test from "node:test";
import assert from "node:assert/strict";
import ReactDOMServer from "react-dom/server";

import { ProgressPanel } from "./ProgressPanel";
import { StateNotice } from "./StateNotice";

test("StateNotice renders title and description", () => {
  const html = ReactDOMServer.renderToString(
    <StateNotice title="Loading" description="Fetching dashboard data." />
  );

  assert.match(html, /Loading/);
  assert.match(html, /Fetching dashboard data/);
});

test("ProgressPanel renders dashboard summary fields", () => {
  const html = ReactDOMServer.renderToString(
    <ProgressPanel
      profile={{
        id: "student-1",
        userId: "user-1",
        name: "Student One",
        email: "student@example.com",
        goals: ["Improve geometry"],
        skillLevel: "beginner",
        learningStyle: "visual",
        subjectFocus: ["Geometry"],
        pacingPreference: "guided",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }}
      summary={{
        totalSessions: 2,
        totalMessages: 8,
        currentTopic: "Triangles",
        recentSummary: "Worked through triangle properties.",
        progressSignal: "Steady progress."
      }}
      sessions={[
        {
          id: "session-1",
          studentId: "student-1",
          userId: "user-1",
          topic: "Geometry",
          currentTopic: "Triangles",
          status: "active",
          summary: "Worked through triangle properties.",
          messages: [],
          startedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }
      ]}
    />
  );

  assert.match(html, /Triangles/);
  assert.match(html, /Steady progress/);
});
