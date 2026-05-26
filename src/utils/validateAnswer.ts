import { ChallengeType } from "../types";
import type { RoadmapNode, ValidationResult } from "../types";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function unavailable(msg?: string): ValidationResult {
  return {
    pass: false,
    feedback: msg || "Evaluation service unavailable. Please try again.",
  };
}

// ─── Strategy handlers ────────────────────────────────────────────────────────

function validateExactMatch(
  node: RoadmapNode,
  userAnswer: string
): ValidationResult {
  const normalised = userAnswer.trim().toLowerCase();
  const expected = (node.correctAnswer ?? "").trim().toLowerCase();

  if (normalised === expected) {
    return { pass: true, feedback: "Correct." };
  }
  return {
    pass: false,
    feedback: `Incorrect. The correct answer is: ${node.correctAnswer}`,
  };
}

function validateNumeric(
  node: RoadmapNode,
  userAnswer: string
): ValidationResult {
  const userNum = parseFloat(userAnswer.trim());
  const expectedNum = parseFloat((node.correctAnswer ?? "").trim());

  if (!isNaN(userNum) && !isNaN(expectedNum) && userNum === expectedNum) {
    return { pass: true, feedback: "Correct." };
  }
  return {
    pass: false,
    feedback: `Incorrect. Expected: ${node.correctAnswer}`,
  };
}

function validateRegex(
  node: RoadmapNode,
  userAnswer: string
): ValidationResult {
  try {
    const pattern = new RegExp(node.correctAnswer ?? "", "i");
    if (pattern.test(userAnswer)) {
      return { pass: true, feedback: "Correct." };
    }
    return { pass: false, feedback: "Incorrect. Your answer did not match the expected pattern." };
  } catch {
    // Malformed regex in node data — fail safely.
    return unavailable();
  }
}

async function validateAiEvaluated(
  node: RoadmapNode,
  userAnswer: string
): Promise<ValidationResult> {
  try {
    const response = await fetch('/api/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        challenge: node.challenge,
        userAnswer,
        validationPrompt: node.validationPrompt
      })
    })

    const result = await response.json()
    return result as ValidationResult
  } catch (err) {
    console.error("[validateAnswer] Failed to evaluate via proxy:", err);
    return unavailable();
  }
}

// ─── Main export ──────────────────────────────────────────────────────────────

async function validateAnswer(
  node: RoadmapNode,
  userAnswer: string
): Promise<ValidationResult> {
  switch (node.challengeType) {
    case ChallengeType.EXACT_MATCH:
      return validateExactMatch(node, userAnswer);

    case ChallengeType.NUMERIC:
      return validateNumeric(node, userAnswer);

    case ChallengeType.REGEX:
      return validateRegex(node, userAnswer);

    case ChallengeType.AI_EVALUATED:
      return validateAiEvaluated(node, userAnswer);

    default:
      return unavailable();
  }
}

export { validateAnswer };
