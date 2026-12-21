import assert from "node:assert/strict";
import test from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ContentBox } from "../src/components/Shared/KonvoVoice/ContentBox";

test("automatic speech failure reveals the reply and offers only a speech retry", () => {
  Object.assign(globalThis, { React });
  const render = (props: Partial<React.ComponentProps<typeof ContentBox>>) =>
    renderToStaticMarkup(React.createElement(ContentBox, {
      content: null,
      speechMode: "automatic",
      messages: [{ id: "reply", role: "assistant", content: "Written reply", speechError: "Audio unavailable." }],
      ttsConfig: { ttsModelId: "test-model", assignmentId: "test", language: "en" },
      ...props,
    }));
  const draft = render({ messages: [{ id: "draft", role: "student", content: "Interim speech", status: "transcribing" }] });
  assert.match(draft, /Interim speech/);
  assert.doesNotMatch(draft, /View message/);
  const html = render({});
  assert.match(html, /Written reply/);
  assert.match(html, /Audio unavailable/);
  assert.match(html, /Retry audio/);
  assert.doesNotMatch(html, /test-model/);
  assert.doesNotMatch(render({ nativeTutorAudio: true }), /Retry audio/);
  assert.doesNotMatch(render({ readOnly: true }), /Retry audio/);
  assert.doesNotMatch(render({ speechMode: "none" }), /Retry audio|Audio unavailable/);
  assert.doesNotMatch(render({ messages: [{ id: "ok", role: "assistant", content: "Spoken" }] }), /Retry audio/);
});
