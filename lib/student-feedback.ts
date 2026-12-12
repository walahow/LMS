import { diagnose, type Diagnosis } from "./diagnose";

export type FeedbackTone = "success" | "info" | "warning" | "danger" | "neutral";

export type QuestionFeedbackInput = {
  answerOk: boolean;
  reasonOk: boolean;
  confident: boolean;
};

export type QuestionFeedback = {
  diagnosis: Diagnosis;
  tone: FeedbackTone;
  icon: string;
  badge: string;
  title: string;
  message: string;
  tip: string;
};

export type OverallFeedbackInput = {
  score: number;
  totalQuestions: number;
  counts: {
    paham: number;
    miskonsepsi: number;
    luckyGuess: number;
    tidakPaham: number;
  };
};

export type OverallFeedback = {
  tone: FeedbackTone;
  icon: string;
  badge: string;
  headline: string;
  message: string;
};

/**
 * Generates tailored pedagogical feedback for a student on a single 3-tier question.
 * Covers all 8 (Tier 1 answer × Tier 2 reason × Tier 3 confidence) combinations,
 * ensuring positive reinforcement is given when the student answers right as well as
 * targeted guidance for partial correctness, lucky guesses, misconceptions, and gaps.
 */
export function getQuestionFeedback({
  answerOk,
  reasonOk,
  confident,
}: QuestionFeedbackInput): QuestionFeedback {
  const diagnosis = diagnose(
    { answer: answerOk ? 1 : 0, reason: reasonOk ? 1 : 0, confident },
    { correct_option: 1, correct_reason: 1 },
  );

  // 1. Answer Right + Reason Right + Confident -> Paham Konsep
  if (answerOk && reasonOk && confident) {
    return {
      diagnosis,
      tone: "success",
      icon: "✓",
      badge: "UMPAN BALIK · PAHAM KONSEP",
      title: "Tepat Sekali! Pemahaman Konsepmu Sudah Kuat",
      message:
        "Jawaban dan alasan ilmiahmu sama-sama benar, serta kamu yakin dengan pilihanmu. Artinya kamu benar-benar menguasai konsep pada soal ini.",
      tip: "Pertahankan cara berpikirmu! Kamu tetap bisa membaca penguatan konsep di bawah agar pemahamanmu makin kokoh.",
    };
  }

  // 2. Answer Right + Reason Right + Not Confident -> Menebak Konsep (Lucky Guess)
  if (answerOk && reasonOk && !confident) {
    return {
      diagnosis,
      tone: "info",
      icon: "✦",
      badge: "UMPAN BALIK · JAWABAN & ALASAN BENAR",
      title: "Jawaban & Alasanmu Sudah Benar — Tingkatkan Keyakinan!",
      message:
        "Sebenarnya pilihan jawaban dan alasan ilmiahmu sudah tepat, tetapi kamu masih merasa ragu. Arah pemahamanmu sudah sesuai dengan konsep yang benar.",
      tip: "Baca kembali penguatan konsep di bawah agar kamu semakin percaya diri saat menemui soal serupa berikutnya.",
    };
  }

  // 3. Answer Right + Reason Wrong + Confident -> Miskonsepsi
  if (answerOk && !reasonOk && confident) {
    return {
      diagnosis,
      tone: "danger",
      icon: "⚠",
      badge: "UMPAN BALIK · JAWABAN BENAR, ALASAN KELIRU",
      title: "Jawabanmu Benar, Tapi Alasannya Belum Tepat (Miskonsepsi)",
      message:
        "Pilihan jawaban Tier 1 kamu sudah benar, namun alasan ilmiah yang dipilih belum sesuai padahal kamu merasa yakin. Ini menandakan masih ada miskonsepsi pada konsep dasarnya.",
      tip: "Bandingkan alasan pilihanmu dengan kunci alasan benar dan penjelasan konsep di bawah untuk meluruskan pemahamanmu.",
    };
  }

  // 4. Answer Right + Reason Wrong + Not Confident -> Tidak Paham (partial Tier 1 right)
  if (answerOk && !reasonOk && !confident) {
    return {
      diagnosis,
      tone: "warning",
      icon: "◐",
      badge: "UMPAN BALIK · JAWABAN BENAR, PERLU PENGUATAN",
      title: "Jawabanmu Sudah Benar, Tapi Alasannya Perlu Diperkuat",
      message:
        "Pilihan jawaban Tier 1 kamu sudah tepat, namun alasan ilmiahnya belum sesuai dan kamu merasa ragu. Bagus karena kamu menyadari bagian mana yang masih membingungkan.",
      tip: "Pelajari kunci alasan dan penjelasan konsep di bawah agar jawaban benar bisa didukung penalaran ilmiah yang kuat.",
    };
  }

  // 5. Answer Wrong + Reason Right + Confident -> Miskonsepsi
  if (!answerOk && reasonOk && confident) {
    return {
      diagnosis,
      tone: "danger",
      icon: "⚠",
      badge: "UMPAN BALIK · ALASAN BENAR, JAWABAN KELIRU",
      title: "Alasanmu Sudah Tepat, Tapi Jawabannya Masih Keliru (Miskonsepsi)",
      message:
        "Alasan ilmiah yang kamu pilih sebenarnya sudah tepat, namun penerapan ke pilihan jawaban Tier 1 belum sesuai padahal kamu merasa yakin.",
      tip: "Cermati kembali hubungan antara alasan benar dan kunci jawaban pada penjelasan konsep di bawah agar lebih tepat saat menerapkan konsep.",
    };
  }

  // 6. Answer Wrong + Reason Right + Not Confident -> Tidak Paham (partial Tier 2 right)
  if (!answerOk && reasonOk && !confident) {
    return {
      diagnosis,
      tone: "warning",
      icon: "◐",
      badge: "UMPAN BALIK · ALASAN BENAR, JAWABAN KELIRU",
      title: "Alasanmu Sudah Tepat, Tinggal Ketelitian di Jawaban",
      message:
        "Alasan ilmiah yang kamu pilih sudah mengarah ke konsep yang benar, tetapi pilihan jawaban Tier 1 masih keliru dan kamu merasa ragu.",
      tip: "Periksa kembali cara menghubungkan alasan ilmiah dengan hasil akhirnya melalui penjelasan konsep di bawah.",
    };
  }

  // 7. Answer Wrong + Reason Wrong + Confident -> Miskonsepsi
  if (!answerOk && !reasonOk && confident) {
    return {
      diagnosis,
      tone: "danger",
      icon: "⚠",
      badge: "UMPAN BALIK · PERINGATAN MISKONSEPSI",
      title: "Peringatan Miskonsepsi — Perlu Pelurusan Konsep",
      message:
        "Kamu merasa yakin, padahal pilihan jawaban dan alasan ilmiah belum tepat. Ini menandakan adanya miskonsepsi yang perlu segera diluruskan.",
      tip: "Perhatikan kunci jawaban, kunci alasan, dan penjelasan konsep di bawah untuk mengganti pemahaman yang keliru dengan konsep ilmiah yang benar.",
    };
  }

  // 8. Answer Wrong + Reason Wrong + Not Confident -> Tidak Paham
  return {
    diagnosis,
    tone: "neutral",
    icon: "○",
    badge: "UMPAN BALIK · PERLU DIPELAJARI ULANG",
    title: "Konsep Ini Masih Perlu Dipelajari Ulang",
    message:
      "Pilihan jawaban dan alasan masih belum tepat, dan kamu menyadari masih ragu. Tidak masalah — mengenali bagian yang belum dipahami adalah langkah awal yang baik.",
    tip: "Pelajari kunci jawaban serta penjelasan konsep di bawah secara perlahan, lalu coba ulangi tes untuk mengukur peningkatanmu.",
  };
}

/**
 * Generates an overall test summary feedback banner for the student,
 * celebrating correct understanding while guiding next review steps.
 */
export function getOverallTestFeedback({
  score,
  totalQuestions,
  counts,
}: OverallFeedbackInput): OverallFeedback {
  const total = Math.max(0, totalQuestions);
  if (total === 0) {
    return {
      tone: "neutral",
      icon: "○",
      badge: "RINGKASAN HASIL",
      headline: "Hasil Evaluasi Tersedia",
      message: "Buka ulasan jawaban untuk memeriksa detail tiap butir soal.",
    };
  }

  const { paham, miskonsepsi, luckyGuess, tidakPaham } = counts;
  const pahamRatio = paham / total;
  const rightBothCount = paham + luckyGuess;

  // Full conceptual mastery
  if (paham === total) {
    return {
      tone: "success",
      icon: "✓",
      badge: "PENGUASAAN SEMPURNA",
      headline: "Luar Biasa! Semua Konsep Sudah Kamu Kuasai",
      message: `Kamu menjawab seluruh ${total} soal dengan jawaban, alasan ilmiah, dan keyakinan yang tepat. Pertahankan konsistensimu dan gunakan ulasan untuk memperdalam pemahaman.`,
    };
  }

  // Strong mastery with zero misconceptions
  if (pahamRatio >= 0.75 && miskonsepsi === 0) {
    const extraNote =
      luckyGuess > 0
        ? `${luckyGuess} soal lainnya juga sudah benar jawaban & alasannya — tinggal perkuat keyakinanmu lewat ulasan.`
        : `Tinjau ${tidakPaham} soal tersisa pada menu ulasan agar penguasaanmu mencapai 100%.`;
    return {
      tone: "success",
      icon: "✓",
      badge: "PEMAHAMAN SANGAT BAIK",
      headline: "Kerja Bagus! Pemahaman Konsepmu Sudah Kuat",
      message: `Kamu sudah memahami konsep secara penuh pada ${paham} dari ${total} soal tanpa miskonsepsi. ${extraNote}`,
    };
  }

  // High Tier-1 score, but hidden misconceptions detected
  if (score >= 70 && miskonsepsi > 0) {
    const positivePrefix =
      paham > 0
        ? `Kamu sudah memahami ${paham} soal dengan tepat dan meraih skor Tier 1 sebesar ${score}%, `
        : `Skor jawaban Tier 1 kamu sudah baik (${score}%), `;
    return {
      tone: "warning",
      icon: "⚠",
      badge: "SKOR BAIK · CEK MISKONSEPSI",
      headline: "Banyak Jawabanmu Sudah Benar, Cek Lagi Alasannya",
      message: `${positivePrefix}tetapi masih ada ${miskonsepsi} soal yang terdeteksi miskonsepsi. Buka ulasan jawaban untuk meluruskan alasan konsepnya.`,
    };
  }

  // Majority of questions have both answer & reason right (including lucky guesses)
  if (rightBothCount / total >= 0.6) {
    const confidenceNote =
      luckyGuess > 0
        ? `Pada ${luckyGuess} soal kamu masih merasa ragu padahal jawaban dan alasanmu sudah benar.`
        : "";
    const misconceptionNote =
      miskonsepsi > 0
        ? ` Perhatikan juga ${miskonsepsi} soal miskonsepsi di halaman ulasan.`
        : " Baca ulasan konsep untuk meningkatkan rasa percaya dirimu.";
    return {
      tone: "info",
      icon: "✦",
      badge: "ARAH KONSEP SUDAH TEPAT",
      headline: "Sebagian Besar Jawaban & Alasanmu Sudah Benar!",
      message: `${rightBothCount} dari ${total} soal sudah tepat di jawaban dan alasan. ${confidenceNote}${misconceptionNote}`.trim(),
    };
  }

  // Dominant misconceptions
  if (miskonsepsi > 0 && miskonsepsi >= tidakPaham) {
    const positivePrefix =
      paham > 0
        ? `Kamu sudah menguasai ${paham} soal dengan baik, namun `
        : "";
    return {
      tone: "danger",
      icon: "⚠",
      badge: "FOKUS PELURUSAN KONSEP",
      headline: "Beberapa Konsep Masih Perlu Diluruskan",
      message: `${positivePrefix}terdeteksi ${miskonsepsi} soal miskonsepsi. Buka ulasan jawaban untuk melihat perbandingan alasan dan penjelasan konsep yang tepat.`,
    };
  }

  // Default: general encouragement & study guidance
  const positivePrefix =
    paham > 0
      ? `Kamu sudah berhasil memahami ${paham} soal dengan tepat. `
      : score > 0
        ? `Beberapa pilihan jawabanmu sudah mengarah benar (skor ${score}%). `
        : "";
  return {
    tone: "warning",
    icon: "◐",
    badge: "TERUS BERLATIH",
    headline: "Langkah Awal yang Baik — Yuk Pelajari Ulasannya!",
    message: `${positivePrefix}Gunakan ulasan jawaban dan penjelasan konsep di setiap soal untuk memperkuat pemahamanmu sebelum mencoba kembali.`,
  };
}

/**
 * Returns an appropriate heading for the concept explanation card so students who
 * answered right see it framed as concept reinforcement rather than only correction.
 */
export function getExplanationHeading({
  answerOk,
  reasonOk,
}: {
  answerOk: boolean;
  reasonOk: boolean;
}): string {
  return answerOk && reasonOk
    ? "PENGUATAN KONSEP & ALASAN BENAR"
    : "PENJELASAN KONSEP & ALASAN BENAR";
}
