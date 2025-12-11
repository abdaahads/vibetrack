import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Check, Flame, Trophy, Activity, X, Sparkles, Loader2, MessageSquare } from 'lucide-react';

const App = () => {
  // --- STATE MANAGEMENT ---
  const [habits, setHabits] = useState([]);
  const [newHabit, setNewHabit] = useState('');
  const [isConfettiActive, setIsConfettiActive] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // AI State
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState(null);

  // --- INITIAL LOAD & PERSISTENCE ---
  useEffect(() => {
    const savedHabits = localStorage.getItem('vibeTrackHabits');
    if (savedHabits) {
      setHabits(JSON.parse(savedHabits));
    } else {
      setHabits([
        { id: 1, text: "Drink 2L Water", completed: false, streak: 3 },
        { id: 2, text: "Code for 30 mins", completed: true, streak: 12 },
        { id: 3, text: "Read 10 pages", completed: false, streak: 5 }
      ]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('vibeTrackHabits', JSON.stringify(habits));
  }, [habits]);

  // --- GEMINI API INTEGRATION ---
  const callGemini = async (prompt) => {
    const apiKey = ""; // Injected by environment
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }]
          })
        }
      );
      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text;
    } catch (error) {
      console.error("AI Error:", error);
      return "The cosmic vibes are interfering. Try again later.";
    }
  };

  const triggerVibeCheck = async () => {
    setShowAIModal(true);
    setAiLoading(true);
    setAiResponse(null);

    const habitSummary = habits.map(h =>
      `- ${h.text}: ${h.completed ? 'Done today' : 'Not done'}. Streak: ${h.streak} days.`
    ).join('\n');

    const prompt = `
      Act as a cool, minimalist, slightly witty habit coach. 
      Here is my current habit data:
      ${habitSummary}
      
      Task:
      1. Give me a "Vibe Check" (2 sentences max). Be encouraging but honest. If I'm doing well, hype me up. If I'm slacking, gently roast me.
      2. Suggest 1 specific, unique new habit I should add based on what I'm already doing.
      
      Format the output exactly like this:
      VIBE: [Your feedback here]
      SUGGESTION: [Your specific habit suggestion]
    `;

    const result = await callGemini(prompt);
    setAiResponse(result);
    setAiLoading(false);
  };

  const acceptSuggestion = () => {
    if (!aiResponse) return;
    // content parsing usually safer with regex, but simple split works for this specific prompt format
    const suggestionLine = aiResponse.split('SUGGESTION:')[1];
    if (suggestionLine) {
      const cleanSuggestion = suggestionLine.trim();
      setNewHabit(cleanSuggestion);
      setShowAIModal(false);
      setShowAddModal(true);
    }
  };

  // --- LOGIC ---
  const addHabit = (e) => {
    e.preventDefault();
    if (!newHabit.trim()) return;
    const newItem = {
      id: Date.now(),
      text: newHabit,
      completed: false,
      streak: 0
    };
    setHabits([...habits, newItem]);
    setNewHabit('');
    setShowAddModal(false);
  };

  const deleteHabit = (id) => {
    setHabits(habits.filter(habit => habit.id !== id));
  };

  const toggleHabit = (id) => {
    const updatedHabits = habits.map(habit => {
      if (habit.id === id) {
        const isNowCompleted = !habit.completed;
        return {
          ...habit,
          completed: isNowCompleted,
          streak: isNowCompleted ? habit.streak + 1 : Math.max(0, habit.streak - 1)
        };
      }
      return habit;
    });
    setHabits(updatedHabits);

    const allCompleted = updatedHabits.every(h => h.completed) && updatedHabits.length > 0;
    if (allCompleted) triggerConfetti();
  };

  const triggerConfetti = () => {
    setIsConfettiActive(true);
    setTimeout(() => setIsConfettiActive(false), 3000);
  };

  const completedCount = habits.filter(h => h.completed).length;
  const totalCount = habits.length;
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 font-sans selection:bg-indigo-500/30">
      {/* Confetti Overlay */}
      {isConfettiActive && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 bg-indigo-500/20 animate-pulse"></div>
          <div className="animate-bounce text-6xl font-bold text-indigo-400 drop-shadow-[0_0_15px_rgba(129,140,248,0.8)]">
            ALL DONE! 🎉
          </div>
        </div>
      )}

      <div className="max-w-md mx-auto min-h-screen flex flex-col relative">

        {/* HEADER */}
        <header className="p-6 pt-10">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-black tracking-tighter bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                VIBETRACK
              </h1>
              <p className="text-neutral-500 text-sm font-medium">Build consistency.</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center">
              <Activity className="w-5 h-5 text-indigo-400" />
            </div>
          </div>

          {/* PROGRESS CARD */}
          <div className="bg-neutral-900/50 border border-neutral-800 rounded-2xl p-5 mb-4 backdrop-blur-sm">
            <div className="flex justify-between items-end mb-2">
              <span className="text-neutral-400 font-medium">Daily Goals</span>
              <span className="text-2xl font-bold text-white">{progress}%</span>
            </div>
            <div className="h-3 w-full bg-neutral-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-700 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs text-neutral-500">
              <Trophy className="w-3 h-3 text-yellow-500" />
              <span>{completedCount} of {totalCount} completed</span>
            </div>
          </div>

          {/* AI COACH BUTTON */}
          <button
            onClick={triggerVibeCheck}
            className="w-full bg-gradient-to-r from-indigo-900/50 to-purple-900/50 hover:from-indigo-800/50 hover:to-purple-800/50 border border-indigo-500/30 rounded-xl p-3 flex items-center justify-center gap-2 text-indigo-200 text-sm font-semibold transition-all group"
          >
            <Sparkles className="w-4 h-4 text-indigo-300 group-hover:scale-110 transition-transform" />
            <span>AI Vibe Check</span>
          </button>
        </header>

        {/* HABIT LIST */}
        <main className="flex-1 px-6 pb-24 overflow-y-auto">
          {habits.length === 0 ? (
            <div className="text-center py-10 opacity-50">
              <p>No habits yet. Start tracking!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {habits.map(habit => (
                <div
                  key={habit.id}
                  onClick={() => toggleHabit(habit.id)}
                  className={`group relative p-4 rounded-xl border transition-all duration-200 cursor-pointer active:scale-[0.98] 
                    ${habit.completed
                      ? 'bg-neutral-900/30 border-neutral-800 opacity-60'
                      : 'bg-neutral-900 border-neutral-800 hover:border-indigo-500/50'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                        ${habit.completed
                          ? 'bg-indigo-500 border-indigo-500'
                          : 'border-neutral-600 group-hover:border-indigo-400'
                        }`}>
                        {habit.completed && <Check className="w-3.5 h-3.5 text-white" />}
                      </div>
                      <span className={`font-medium text-lg transition-all ${habit.completed ? 'line-through text-neutral-500' : 'text-white'}`}>
                        {habit.text}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1 text-xs font-mono text-neutral-500 bg-neutral-950 px-2 py-1 rounded-md">
                        <Flame className={`w-3 h-3 ${habit.streak > 0 ? 'text-orange-500' : 'text-neutral-600'}`} />
                        {habit.streak}
                      </div>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteHabit(habit.id); }}
                        className="p-2 text-neutral-600 hover:text-red-400 transition-colors rounded-full hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>

        {/* ADD BUTTON */}
        <button
          onClick={() => setShowAddModal(true)}
          className="absolute bottom-8 right-6 w-14 h-14 bg-indigo-500 hover:bg-indigo-400 text-white rounded-full shadow-[0_0_20px_rgba(99,102,241,0.4)] flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
        >
          <Plus className="w-7 h-7" />
        </button>

        {/* AI MODAL */}
        {showAIModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-neutral-900 border border-neutral-800 w-full max-w-sm rounded-2xl p-6 shadow-2xl">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-indigo-400" />
                  Vibe Coach
                </h2>
                <button onClick={() => setShowAIModal(false)} className="text-neutral-400 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="min-h-[150px] flex items-center justify-center">
                {aiLoading ? (
                  <div className="flex flex-col items-center gap-3 text-neutral-400">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                    <p className="text-sm">Reading the vibes...</p>
                  </div>
                ) : (
                  <div className="space-y-4 text-left">
                    {aiResponse && (
                      <>
                        <div className="bg-indigo-900/20 p-4 rounded-xl border border-indigo-500/20">
                          <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">Feedback</h3>
                          <p className="text-sm text-neutral-200 leading-relaxed">
                            {aiResponse.split('VIBE:')[1]?.split('SUGGESTION:')[0] || "You're doing great, just keep pushing!"}
                          </p>
                        </div>

                        <div className="bg-purple-900/20 p-4 rounded-xl border border-purple-500/20">
                          <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-1">New Idea</h3>
                          <p className="text-sm text-neutral-200 mb-3">
                            {aiResponse.split('SUGGESTION:')[1] || "Drink water."}
                          </p>
                          <button
                            onClick={acceptSuggestion}
                            className="w-full py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-xs font-medium text-white transition-colors flex items-center justify-center gap-2"
                          >
                            <Plus className="w-3 h-3" />
                            Add this habit
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ADD HABIT MODAL */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 flex items-center justify-center p-4">
            <div className="bg-neutral-900 border border-neutral-800 w-full max-w-sm rounded-2xl p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">New Habit</h2>
                <button onClick={() => setShowAddModal(false)} className="text-neutral-400 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <form onSubmit={addHabit}>
                <input
                  autoFocus
                  type="text"
                  placeholder="e.g. Meditate 10 mins..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl p-4 text-white placeholder-neutral-600 focus:outline-none focus:border-indigo-500 mb-6"
                  value={newHabit}
                  onChange={(e) => setNewHabit(e.target.value)}
                />
                <button
                  type="submit"
                  className="w-full bg-white text-black font-bold py-4 rounded-xl hover:bg-neutral-200 transition-colors"
                >
                  Create Habit
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default App;