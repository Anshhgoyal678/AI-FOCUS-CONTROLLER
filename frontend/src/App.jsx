import { useEffect, useMemo, useRef, useState } from "react";

const API_URL = "http://127.0.0.1:8000/analyze";

const playlistMap = {
  "Lo-fi": [
    { title: "Lo-Fi 1", src: "/audio/Lo-Fi1.mp3" },
    { title: "Lo-Fi 2", src: "/audio/Lo-Fi2.mp3" },
    { title: "Lo-Fi 3", src: "/audio/Lo-Fi3.mp3" },
    { title: "Lo-Fi 4", src: "/audio/Lo-Fi4.mp3" },
    { title: "Lo-Fi 5", src: "/audio/Lo-Fi5.mp3" },
  ],
  "White Noise": [{ title: "White Noise", src: "/audio/White-Noise.mp3" }],
  Chill: [
    { title: "Chill 1", src: "/audio/Chill1.mp3" },
    { title: "Chill 2", src: "/audio/Chill2.mp3" },
    { title: "Chill 3", src: "/audio/Chill3.mp3" },
    { title: "Chill 4", src: "/audio/Chill4.mp3" },
  ],
  Energy: [
    { title: "Energy 1", src: "/audio/Energy1.mp3" },
    { title: "Energy 2", src: "/audio/Energy2.mp3" },
    { title: "Energy 3", src: "/audio/Energy3.mp3" },
    { title: "Energy 4", src: "/audio/Energy4.mp3" },
  ],
  Silence: [],
};

const glowMap = {
  "Lo-fi": "from-sky-400/35 via-cyan-400/15 to-transparent",
  "White Noise": "from-emerald-400/35 via-teal-400/15 to-transparent",
  Chill: "from-violet-400/30 via-fuchsia-400/12 to-transparent",
  Energy: "from-amber-400/35 via-rose-400/15 to-transparent",
  Silence: "from-slate-300/20 via-slate-400/10 to-transparent",
};

const meterMap = {
  "Lo-fi": "bg-sky-400",
  "White Noise": "bg-emerald-400",
  Chill: "bg-violet-400",
  Energy: "bg-amber-400",
  Silence: "bg-slate-300",
};

const iconMap = {
  "Lo-fi": "\uD83C\uDFB5",
  "White Noise": "\uD83C\uDF27\uFE0F",
  Chill: "\u2728",
  Energy: "\uD83D\uDD25",
  Silence: "\uD83D\uDD07",
};

const initialState = {
  activity: "Study",
  focus_level: 6,
  distraction_level: 4,
  time_of_day: "Night",
};

function pickRandomTrack(playlist, currentTrack = null) {
  if (!playlist.length) {
    return null;
  }

  if (playlist.length === 1) {
    return playlist[0];
  }

  let nextTrack = playlist[Math.floor(Math.random() * playlist.length)];

  while (currentTrack && nextTrack.src === currentTrack.src) {
    nextTrack = playlist[Math.floor(Math.random() * playlist.length)];
  }

  return nextTrack;
}

function App() {
  const [formData, setFormData] = useState(initialState);
  const [result, setResult] = useState({
    recommendation: "Ready",
    score: 0,
    reason: "Choose your current state and click Start AI Control to let the agent evaluate the best audio environment.",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentTrack, setCurrentTrack] = useState(null);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLooping, setIsLooping] = useState(false);
  const audioRef = useRef(null);

  const glowClass = glowMap[result.recommendation] ?? glowMap["Lo-fi"];
  const meterClass = meterMap[result.recommendation] ?? meterMap["Lo-fi"];
  const activePlaylist = playlistMap[result.recommendation] ?? [];

  const focusMeterWidth = useMemo(() => `${result.score}%`, [result.score]);

  useEffect(() => {
    if (!hasAnalyzed) {
      return;
    }

    const player = audioRef.current;

    if (!player) {
      return;
    }

    if (!currentTrack?.src) {
      player.pause();
      player.removeAttribute("src");
      player.load();
      setIsPlaying(false);
      return;
    }

    player.src = currentTrack.src;
    player
      .play()
      .then(() => {
        setIsPlaying(true);
      })
      .catch(() => {
        // Browsers may block autoplay until a user gesture occurs.
        setIsPlaying(false);
      });
  }, [currentTrack, hasAnalyzed]);

  useEffect(() => {
    const player = audioRef.current;

    if (!player) {
      return;
    }

    player.loop = isLooping;
  }, [isLooping]);

  useEffect(() => {
    if (!hasAnalyzed) {
      setCurrentTrack(null);
      return;
    }

    if (result.recommendation === "Silence") {
      setCurrentTrack(null);
      return;
    }

    if (!activePlaylist.length) {
      setCurrentTrack(null);
      return;
    }

    setCurrentTrack((existingTrack) => pickRandomTrack(activePlaylist, existingTrack));
  }, [result.recommendation, activePlaylist, hasAnalyzed]);

  const handleChange = (key, value) => {
    setFormData((current) => ({ ...current, [key]: value }));
  };

  const handleAnalyze = async () => {
    setLoading(true);
    setError("");
    setHasAnalyzed(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("The AI controller could not analyze the current state.");
      }

      const data = await response.json();
      setResult(data);
    } catch (requestError) {
      setError(requestError.message || "Unable to reach the FastAPI backend.");
    } finally {
      setLoading(false);
    }
  };

  const handleNextTrack = () => {
    if (!activePlaylist.length) {
      return;
    }

    if (!currentTrack) {
      setCurrentTrack(activePlaylist[0]);
      return;
    }

    const currentIndex = activePlaylist.findIndex((track) => track.src === currentTrack.src);
    const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % activePlaylist.length : 0;
    setCurrentTrack(activePlaylist[nextIndex]);
  };

  const handlePreviousTrack = () => {
    if (!activePlaylist.length) {
      return;
    }

    if (!currentTrack) {
      setCurrentTrack(activePlaylist[0]);
      return;
    }

    const currentIndex = activePlaylist.findIndex((track) => track.src === currentTrack.src);
    const previousIndex = currentIndex > 0 ? currentIndex - 1 : activePlaylist.length - 1;
    setCurrentTrack(activePlaylist[previousIndex]);
  };

  const handleShuffle = () => {
    if (!activePlaylist.length) {
      return;
    }

    setCurrentTrack((existingTrack) => pickRandomTrack(activePlaylist, existingTrack));
  };

  const handlePlayPause = async () => {
    const player = audioRef.current;

    if (!player || !hasAnalyzed || !currentTrack?.src) {
      return;
    }

    if (player.paused) {
      try {
        await player.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
      return;
    }

    player.pause();
    setIsPlaying(false);
  };

  const handleToggleLoop = () => {
    setIsLooping((current) => !current);
  };

  return (
    <div className="relative overflow-hidden">
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${glowClass} blur-3xl`} />

      <main className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center px-6 py-12 lg:px-10">
        <section className="mb-8 text-center">
          <p className="mb-4 inline-flex rounded-full border border-sky-300/20 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.35em] text-sky-100/75">
            Utility-Based Intelligent Agent
          </p>
          <h1 className="text-4xl font-black tracking-tight text-white md:text-6xl">
            {"\uD83C\uDFA7"} AI Focus Controller
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-base leading-8 text-slate-300 md:text-lg">
            A full-stack AI-inspired system that perceives your current work state, evaluates utility,
            and acts by controlling the best audio environment for focus.
          </p>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="glass-card p-6 md:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="panel-title">Input Panel</p>
                <h2 className="mt-3 text-2xl font-bold text-white">Configure the session state</h2>
              </div>
              <div className="hidden rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300 md:block">
                Inputs = Percepts
              </div>
            </div>

            <div className="mt-8 grid gap-6">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">Activity</span>
                <select
                  value={formData.activity}
                  onChange={(event) => handleChange("activity", event.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
                >
                  <option>Study</option>
                  <option>Coding</option>
                  <option>Relax</option>
                  <option>Gaming</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">
                  Focus Level: {formData.focus_level}
                </span>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={formData.focus_level}
                  onChange={(event) => handleChange("focus_level", Number(event.target.value))}
                  className="range-input"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">
                  Distraction Level: {formData.distraction_level}
                </span>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={formData.distraction_level}
                  onChange={(event) => handleChange("distraction_level", Number(event.target.value))}
                  className="range-input"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-200">Time of Day</span>
                <select
                  value={formData.time_of_day}
                  onChange={(event) => handleChange("time_of_day", event.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3 text-slate-100 outline-none transition focus:border-sky-400/60"
                >
                  <option>Morning</option>
                  <option>Afternoon</option>
                  <option>Night</option>
                </select>
              </label>
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading}
              className="mt-8 inline-flex w-full items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-r from-sky-500 to-emerald-400 px-5 py-4 text-base font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:scale-[1.01] hover:shadow-sky-400/30 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? "Analyzing Focus State..." : "Start AI Control"}
            </button>

            {error ? <p className="mt-4 text-sm text-rose-300">{error}</p> : null}
          </div>

          <div className="space-y-6">
            <div className="glass-card relative overflow-hidden p-6 md:p-8">
              <div className="absolute -right-10 top-6 h-28 w-28 rounded-full bg-white/10 blur-3xl" />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="panel-title">Output Panel</p>
                  <h2 className="mt-3 text-3xl font-extrabold text-white">{result.recommendation}</h2>
                </div>
                <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">
                  Score {result.score}/100
                </div>
              </div>

              <p className="mt-5 text-base leading-8 text-slate-300">{result.reason}</p>

              <div className="mt-8">
                <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                  <span>Focus Meter</span>
                  <span>{result.score}% optimized</span>
                </div>
                <div className="h-3 rounded-full bg-white/10">
                  <div
                    className={`h-3 rounded-full ${meterClass} transition-all duration-700`}
                    style={{ width: focusMeterWidth }}
                  />
                </div>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Perceive</p>
                  <p className="mt-2 text-sm text-slate-200">Reads context from user activity and attention levels.</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Think</p>
                  <p className="mt-2 text-sm text-slate-200">Applies utility scoring to estimate the best outcome.</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Act</p>
                  <p className="mt-2 text-sm text-slate-200">Switches to the recommended audio environment.</p>
                </div>
              </div>
            </div>

            <div className="glass-card p-6 md:p-8">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="panel-title">Now Playing</p>
                  <h3 className="mt-3 text-2xl font-bold text-white">
                    {!hasAnalyzed
                      ? "Waiting for AI Decision"
                      : result.recommendation === "Silence"
                        ? "Silence Mode Active"
                        : `${result.recommendation} Mode`}
                  </h3>
                  {currentTrack ? (
                    <p className="mt-2 text-sm text-slate-400">Track: {currentTrack.title}</p>
                  ) : (
                    <p className="mt-2 text-sm text-slate-400">Track: No audio playing</p>
                  )}
                </div>
                <div className="animate-pulse-glow">
                  <div className={`h-4 w-4 rounded-full ${meterClass}`} />
                </div>
              </div>

              <div className="mt-6 flex items-center gap-4">
                <div className="grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-white/5 text-3xl animate-float">
                  {iconMap[result.recommendation]}
                </div>
                <div className="text-sm leading-7 text-slate-300">
                  Playback begins only after you run the AI controller. Each mode uses its own local playlist, while
                  Silence pauses the player entirely.
                </div>
              </div>

              {loading ? (
                <div className="mt-8 flex items-center gap-3 rounded-2xl border border-sky-300/20 bg-sky-400/10 px-4 py-4 text-sm text-sky-100">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-sky-300 border-t-transparent" />
                  Processing percepts and selecting the highest-utility audio mode...
                </div>
              ) : null}

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handlePreviousTrack}
                  disabled={!hasAnalyzed || !activePlaylist.length || loading}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={handlePlayPause}
                  disabled={!hasAnalyzed || !currentTrack?.src || loading}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {isPlaying ? "Pause" : "Play"}
                </button>
                <button
                  type="button"
                  onClick={handleNextTrack}
                  disabled={!hasAnalyzed || !activePlaylist.length || loading}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next Track
                </button>
                <button
                  type="button"
                  onClick={handleShuffle}
                  disabled={!hasAnalyzed || !activePlaylist.length || loading}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Shuffle
                </button>
                <button
                  type="button"
                  onClick={handleToggleLoop}
                  disabled={!hasAnalyzed || !currentTrack?.src || loading}
                  className={`rounded-2xl border px-4 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    isLooping
                      ? "border-sky-300/30 bg-sky-400/15 text-sky-100"
                      : "border-white/10 bg-white/5 text-slate-100 hover:bg-white/10"
                  }`}
                >
                  {isLooping ? "Loop On" : "Loop Off"}
                </button>
              </div>

              <audio
                ref={audioRef}
                controls
                className="mt-8 w-full opacity-90"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => {
                  setIsPlaying(false);
                  if (!isLooping) {
                    handleNextTrack();
                  }
                }}
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
