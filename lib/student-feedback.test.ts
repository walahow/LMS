import { describe, expect, it } from "vitest";
import {
  getExplanationHeading,
  getOverallTestFeedback,
  getQuestionFeedback,
} from "./student-feedback";

describe("getQuestionFeedback", () => {
  it("gives positive reinforcement when answer right + reason right + confident (paham)", () => {
    const fb = getQuestionFeedback({ answerOk: true, reasonOk: true, confident: true });
    expect(fb.diagnosis).toBe("paham");
    expect(fb.tone).toBe("success");
    expect(fb.icon).toBe("✓");
    expect(fb.title).toContain("Tepat Sekali");
    expect(fb.message).toContain("benar");
    expect(fb.tip).toBeTruthy();
  });

  it("gives encouraging confirmation when answer right + reason right + not confident (lucky_guess)", () => {
    const fb = getQuestionFeedback({ answerOk: true, reasonOk: true, confident: false });
    expect(fb.diagnosis).toBe("lucky_guess");
    expect(fb.tone).toBe("info");
    expect(fb.title).toContain("Sudah Benar");
    expect(fb.message).toContain("tepat");
  });

  it("acknowledges right Tier 1 answer while flagging misconception when reason wrong + confident", () => {
    const fb = getQuestionFeedback({ answerOk: true, reasonOk: false, confident: true });
    expect(fb.diagnosis).toBe("miskonsepsi");
    expect(fb.tone).toBe("danger");
    expect(fb.title).toContain("Jawabanmu Benar");
    expect(fb.message).toContain("miskonsepsi");
  });

  it("acknowledges right Tier 1 answer while guiding reasoning when reason wrong + not confident", () => {
    const fb = getQuestionFeedback({ answerOk: true, reasonOk: false, confident: false });
    expect(fb.diagnosis).toBe("tidak_paham");
    expect(fb.tone).toBe("warning");
    expect(fb.title).toContain("Jawabanmu Sudah Benar");
  });

  it("acknowledges right Tier 2 reason while flagging misconception when answer wrong + confident", () => {
    const fb = getQuestionFeedback({ answerOk: false, reasonOk: true, confident: true });
    expect(fb.diagnosis).toBe("miskonsepsi");
    expect(fb.tone).toBe("danger");
    expect(fb.title).toContain("Alasanmu Sudah Tepat");
  });

  it("acknowledges right Tier 2 reason when answer wrong + not confident", () => {
    const fb = getQuestionFeedback({ answerOk: false, reasonOk: true, confident: false });
    expect(fb.diagnosis).toBe("tidak_paham");
    expect(fb.tone).toBe("warning");
    expect(fb.title).toContain("Alasanmu Sudah Tepat");
  });

  it("flags misconception when both wrong + confident", () => {
    const fb = getQuestionFeedback({ answerOk: false, reasonOk: false, confident: true });
    expect(fb.diagnosis).toBe("miskonsepsi");
    expect(fb.tone).toBe("danger");
    expect(fb.title).toContain("Miskonsepsi");
  });

  it("gives supportive guidance when both wrong + not confident", () => {
    const fb = getQuestionFeedback({ answerOk: false, reasonOk: false, confident: false });
    expect(fb.diagnosis).toBe("tidak_paham");
    expect(fb.tone).toBe("neutral");
    expect(fb.title).toContain("Dipela");
  });
});

describe("getOverallTestFeedback", () => {
  it("celebrates full conceptual mastery when all questions are paham", () => {
    const fb = getOverallTestFeedback({
      score: 100,
      totalQuestions: 6,
      counts: { paham: 6, miskonsepsi: 0, luckyGuess: 0, tidakPaham: 0 },
    });
    expect(fb.tone).toBe("success");
    expect(fb.badge).toBe("PENGUASAAN SEMPURNA");
    expect(fb.message).toContain("6");
  });

  it("praises strong mastery (>=75% paham, 0 misconceptions)", () => {
    const fb = getOverallTestFeedback({
      score: 100,
      totalQuestions: 4,
      counts: { paham: 3, miskonsepsi: 0, luckyGuess: 1, tidakPaham: 0 },
    });
    expect(fb.tone).toBe("success");
    expect(fb.badge).toBe("PEMAHAMAN SANGAT BAIK");
    expect(fb.message).toContain("1 soal lainnya");
  });

  it("praises high Tier-1 score while highlighting hidden misconceptions", () => {
    const fb = getOverallTestFeedback({
      score: 80,
      totalQuestions: 10,
      counts: { paham: 4, miskonsepsi: 4, luckyGuess: 0, tidakPaham: 2 },
    });
    expect(fb.tone).toBe("warning");
    expect(fb.message).toContain("4 soal");
    expect(fb.message).toContain("miskonsepsi");
  });

  it("encourages confidence when majority of questions are right via lucky guess", () => {
    const fb = getOverallTestFeedback({
      score: 67,
      totalQuestions: 6,
      counts: { paham: 1, miskonsepsi: 0, luckyGuess: 3, tidakPaham: 2 },
    });
    expect(fb.tone).toBe("info");
    expect(fb.message).toContain("4 dari 6");
    expect(fb.message).toContain("3 soal");
  });

  it("highlights misconception remediation when misconceptions dominate", () => {
    const fb = getOverallTestFeedback({
      score: 33,
      totalQuestions: 6,
      counts: { paham: 1, miskonsepsi: 4, luckyGuess: 0, tidakPaham: 1 },
    });
    expect(fb.tone).toBe("danger");
    expect(fb.message).toContain("1 soal");
    expect(fb.message).toContain("4 soal miskonsepsi");
  });

  it("handles zero questions safely", () => {
    const fb = getOverallTestFeedback({
      score: 0,
      totalQuestions: 0,
      counts: { paham: 0, miskonsepsi: 0, luckyGuess: 0, tidakPaham: 0 },
    });
    expect(fb.tone).toBe("neutral");
  });
});

describe("getExplanationHeading", () => {
  it("frames explanation as reinforcement when both answer and reason are right", () => {
    expect(getExplanationHeading({ answerOk: true, reasonOk: true })).toBe(
      "PENGUATAN KONSEP & ALASAN BENAR",
    );
  });

  it("uses standard explanation heading when either answer or reason is wrong", () => {
    expect(getExplanationHeading({ answerOk: true, reasonOk: false })).toBe(
      "PENJELASAN KONSEP & ALASAN BENAR",
    );
    expect(getExplanationHeading({ answerOk: false, reasonOk: true })).toBe(
      "PENJELASAN KONSEP & ALASAN BENAR",
    );
    expect(getExplanationHeading({ answerOk: false, reasonOk: false })).toBe(
      "PENJELASAN KONSEP & ALASAN BENAR",
    );
  });
});
