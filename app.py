import time

import streamlit as st


st.set_page_config(
    page_title="AI Focus State Controller",
    page_icon="🎧",
    layout="centered",
)


ACTIVITY_WEIGHTS = {
    "Study": 18,
    "Coding": 20,
    "Relax": -6,
    "Gaming": -2,
}

TIME_WEIGHTS = {
    "Morning": 2,
    "Afternoon": 0,
    "Night": 6,
}


def calculate_focus_score(activity: str, time_of_day: str, focus_level: int, distraction_level: int) -> int:
    """Compute a utility score from the current user state."""
    base_score = 40

    # Utility-based rules: activities linked to deep work raise score.
    activity_score = ACTIVITY_WEIGHTS.get(activity, 0)

    # Strong self-reported focus meaningfully improves the utility score.
    focus_score = focus_level * 5

    # Distraction directly works against the agent goal, so it is penalized.
    distraction_penalty = distraction_level * 4

    # Night sessions get a slight bump per the requirement.
    time_bonus = TIME_WEIGHTS.get(time_of_day, 0)

    total_score = base_score + activity_score + focus_score + time_bonus - distraction_penalty
    return max(0, min(100, total_score))


def get_recommendation(score: int, activity: str, distraction_level: int) -> tuple[str, str, str]:
    """Map the utility score to a focus-state action."""
    if score >= 80:
        recommendation = "🔇 Silence Mode"
        why = (
            "Your focus state is already strong, so the best action is to reduce audio clutter "
            "and protect deep concentration."
        )
        motivation = "You are in a high-control state. Keep the environment minimal and stay locked in."
    elif score >= 60:
        recommendation = "🎵 Lo-fi Music"
        why = (
            "You have a productive balance of focus and calm. Lo-fi music supports sustained attention "
            "without adding too much stimulation."
        )
        motivation = "This is a solid working rhythm. Maintain it and let consistency do the rest."
    elif distraction_level >= 7 or activity == "Relax":
        recommendation = "🌊 White Noise"
        why = (
            "Your environment likely needs distraction masking. White noise helps block interruptions "
            "and creates a steady background for attention recovery."
        )
        motivation = "Reset the noise floor, simplify the moment, and rebuild focus one step at a time."
    else:
        recommendation = "🔥 High Energy Music"
        why = (
            "Your current state suggests you need extra stimulation to increase momentum and engagement, "
            "especially if your focus level is not yet stable."
        )
        motivation = "Energy first, then discipline. Use the boost to get moving and convert motion into focus."

    return recommendation, why, motivation


def inject_styles() -> None:
    """Apply the premium dark theme and section styling."""
    st.markdown(
        """
        <style>
            .stApp {
                background:
                    radial-gradient(circle at top left, rgba(56, 189, 248, 0.18), transparent 28%),
                    radial-gradient(circle at top right, rgba(34, 197, 94, 0.14), transparent 22%),
                    linear-gradient(135deg, #06070b 0%, #0d111a 45%, #111827 100%);
                color: #e5eefc;
            }
            .block-container {
                max-width: 860px;
                padding-top: 2rem;
                padding-bottom: 3rem;
            }
            .hero-card, .panel-card, .result-card {
                background: rgba(12, 18, 28, 0.84);
                border: 1px solid rgba(148, 163, 184, 0.18);
                border-radius: 24px;
                padding: 1.4rem;
                box-shadow: 0 24px 80px rgba(0, 0, 0, 0.34);
                backdrop-filter: blur(18px);
            }
            .hero-title {
                text-align: center;
                font-size: 2.8rem;
                font-weight: 800;
                letter-spacing: 0.02em;
                color: #f8fafc;
                margin-bottom: 0.35rem;
            }
            .hero-subtitle {
                text-align: center;
                color: #9fb1c9;
                font-size: 1rem;
                line-height: 1.6;
                margin-bottom: 0;
            }
            .section-title {
                font-size: 1.15rem;
                font-weight: 700;
                color: #dbeafe;
                margin-bottom: 0.9rem;
            }
            .result-card {
                border: 1px solid rgba(56, 189, 248, 0.35);
                background: linear-gradient(145deg, rgba(15, 23, 42, 0.95), rgba(12, 18, 28, 0.88));
            }
            .result-title {
                font-size: 0.95rem;
                text-transform: uppercase;
                letter-spacing: 0.12em;
                color: #7dd3fc;
                margin-bottom: 0.5rem;
            }
            .recommendation-text {
                font-size: 2rem;
                font-weight: 800;
                color: #f8fafc;
                margin-bottom: 0.9rem;
            }
            .score-pill {
                display: inline-block;
                margin-top: 0.75rem;
                padding: 0.45rem 0.9rem;
                border-radius: 999px;
                background: rgba(14, 165, 233, 0.12);
                border: 1px solid rgba(125, 211, 252, 0.28);
                color: #bae6fd;
                font-weight: 600;
            }
            .micro-copy {
                color: #c8d5e6;
                line-height: 1.7;
                margin-bottom: 0;
            }
            div[data-testid="stButton"] > button {
                width: 100%;
                border-radius: 14px;
                padding: 0.8rem 1rem;
                border: 1px solid rgba(125, 211, 252, 0.25);
                background: linear-gradient(90deg, #0ea5e9 0%, #22c55e 100%);
                color: white;
                font-weight: 700;
                box-shadow: 0 12px 30px rgba(14, 165, 233, 0.25);
            }
            div[data-testid="stButton"] > button:hover {
                border-color: rgba(255, 255, 255, 0.25);
            }
            div[data-testid="stExpander"] {
                border: 1px solid rgba(148, 163, 184, 0.16);
                border-radius: 18px;
                overflow: hidden;
                background: rgba(9, 14, 24, 0.72);
            }
        </style>
        """,
        unsafe_allow_html=True,
    )


def render_header() -> None:
    st.markdown(
        """
        <div class="hero-card">
            <div class="hero-title">🎧 AI Focus State Controller</div>
            <p class="hero-subtitle">
                An AI-inspired productivity assistant that evaluates your current state and recommends
                the best audio environment for stronger concentration and reduced distraction.
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )


def render_project_overview() -> None:
    st.markdown(
        """
        <div class="panel-card">
            <div class="section-title">🌐 Project Overview</div>
            <p class="micro-copy">
                This application simulates a real-world AI system using rule-based reasoning rather than
                machine learning. It behaves like a utility-based intelligent agent: it perceives the
                user's current context, evaluates which outcome is most useful, and takes action by
                recommending an audio mode that should maximize focus and productivity.
            </p>
        </div>
        """,
        unsafe_allow_html=True,
    )


def render_agent_explanation() -> None:
    with st.expander("🧠 How the AI Agent Works"):
        st.markdown(
            """
            This project models a **Utility-Based Intelligent Agent** and is aligned with core AI syllabus ideas.

            - **Inputs = Percepts:** activity, time of day, focus level, and distraction level.
            - **Thinking Step:** the system applies weighted logic through a utility function.
            - **Output = Action:** the agent selects one audio environment.
            - **Goal = Maximize focus:** productivity should increase while distractions are reduced.

            **Perceive → Think → Act**

            - **Perceive:** collect the user's current state from the interface.
            - **Think:** calculate a focus score using rule-based decision logic.
            - **Act:** recommend Lo-fi Music, White Noise, Silence Mode, or High Energy Music.

            **Why this counts as AI**

            - It behaves as an **intelligent agent** by responding to environmental inputs.
            - It is **goal-based** because its purpose is to improve concentration and productivity.
            - It is **utility-based** because it compares possible outcomes and chooses the most useful one.

            This project does not use machine learning, but it still fits the AI syllabus because
            intelligence can also be demonstrated through structured reasoning, decision rules,
            and goal-driven action selection.
            """
        )


def main() -> None:
    inject_styles()
    render_header()
    st.write("")
    render_project_overview()

    st.write("")
    st.markdown('<div class="section-title">⚙️ Session Inputs</div>', unsafe_allow_html=True)

    with st.container():
        st.markdown('<div class="panel-card">', unsafe_allow_html=True)
        activity = st.selectbox("🎯 Activity", ["Study", "Coding", "Relax", "Gaming"])
        time_of_day = st.selectbox("🕒 Time of Day", ["Morning", "Afternoon", "Night"])
        focus_level = st.slider("🧠 Focus Level", min_value=0, max_value=10, value=6)
        distraction_level = st.slider("📱 Distraction Level", min_value=0, max_value=10, value=4)
        simulate = st.button("🚀 Simulate Session")
        st.markdown("</div>", unsafe_allow_html=True)

    score = calculate_focus_score(activity, time_of_day, focus_level, distraction_level)
    recommendation, explanation, motivation = get_recommendation(score, activity, distraction_level)

    st.write("")
    st.markdown('<div class="section-title">📊 Recommendation Output</div>', unsafe_allow_html=True)
    st.markdown(
        f"""
        <div class="result-card">
            <div class="result-title">Recommended Focus Mode</div>
            <div class="recommendation-text">{recommendation}</div>
            <p class="micro-copy">{explanation}</p>
            <div class="score-pill">Focus Score: {score}/100</div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    st.caption(
        "AI decision flow: percepts from the user are evaluated by a utility function, then the best action is selected."
    )

    if simulate:
        st.write("")
        st.markdown('<div class="section-title">🎬 Session Simulation</div>', unsafe_allow_html=True)
        progress_text = st.empty()
        progress_bar = st.progress(0)

        for percent in range(0, 101, 10):
            progress_text.markdown(f"Simulating focus environment... **{percent}%**")
            progress_bar.progress(percent)
            time.sleep(0.08)

        st.success(motivation)

    st.write("")
    render_agent_explanation()


if __name__ == "__main__":
    main()
