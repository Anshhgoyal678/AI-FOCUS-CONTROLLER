from dataclasses import dataclass


ACTIVITY_WEIGHTS = {
    "Study": 18,
    "Coding": 20,
    "Relax": -8,
    "Gaming": -2,
}

TIME_WEIGHTS = {
    "Morning": 2,
    "Afternoon": 0,
    "Night": 6,
}


@dataclass
class AnalysisResult:
    recommendation: str
    score: int
    reason: str


def calculate_focus_score(
    activity: str,
    focus_level: int,
    distraction_level: int,
    time_of_day: str,
) -> int:
    """Compute a bounded utility score for the current user state."""
    base_score = 40
    activity_score = ACTIVITY_WEIGHTS.get(activity, 0)
    focus_score = focus_level * 5
    distraction_penalty = distraction_level * 4
    time_bonus = TIME_WEIGHTS.get(time_of_day, 0)

    total = base_score + activity_score + focus_score + time_bonus - distraction_penalty
    return max(0, min(100, total))


def choose_recommendation(score: int, activity: str, distraction_level: int) -> tuple[str, str]:
    """Map the computed utility score to the best audio action."""
    if score >= 80:
        return (
            "Silence",
            "Your focus state is already strong, so the agent selects silence to protect deep concentration "
            "and eliminate unnecessary audio stimulation.",
        )

    if score >= 60:
        return (
            "Lo-fi",
            "The current state supports calm, sustained productivity. Lo-fi is selected because it maintains "
            "momentum without becoming too distracting.",
        )

    if activity == "Relax" and distraction_level <= 6:
        return (
            "Chill",
            "The agent detects a calmer, lower-pressure state. Chill music is selected to keep the environment "
            "pleasant and steady without pushing for deep-focus intensity.",
        )

    if distraction_level >= 7 or activity == "Relax":
        return (
            "White Noise",
            "Distraction is high or recovery is needed, so white noise is chosen to mask interruptions and "
            "stabilize the listening environment.",
        )

    return (
        "Energy",
        "The utility score suggests more stimulation is needed. High-energy music is selected to increase "
        "alertness, drive, and task engagement.",
    )


def analyze_focus_state(
    activity: str,
    focus_level: int,
    distraction_level: int,
    time_of_day: str,
) -> AnalysisResult:
    score = calculate_focus_score(activity, focus_level, distraction_level, time_of_day)
    recommendation, reason = choose_recommendation(score, activity, distraction_level)
    return AnalysisResult(recommendation=recommendation, score=score, reason=reason)
