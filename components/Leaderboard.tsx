import React, { useState, useEffect } from 'react';

interface LeaderboardEntry {
  name: string;
  totalTime: number;
  score: number;
  timestamp: number;
  heroClass: string;
}

interface LeaderboardProps {
  onClose: () => void;
  currentScore?: {
    name: string;
    totalTime: number;
    score: number;
    heroClass: string;
  } | null;
}

const ADMIN_PASSWORD = 'ZERO@09'; // Change this to your secure password
const MAX_ENTRIES = 100;

const Leaderboard: React.FC<LeaderboardProps> = ({ onClose, currentScore }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [playerName, setPlayerName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);

  // Load leaderboard from persistent storage
  useEffect(() => {
    loadLeaderboard();
  }, []);

  // Auto-submit if currentScore has a name
  useEffect(() => {
    if (currentScore && currentScore.name && !submitted) {
      submitScore(currentScore.name);
    }
  }, [currentScore]);

  const LEADERBOARD_KEY = 'biodiversity_defender_leaderboard';

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const raw = localStorage.getItem(LEADERBOARD_KEY);
      if (raw) {
        const data = JSON.parse(raw);
        setEntries(data.sort((a: LeaderboardEntry, b: LeaderboardEntry) => b.score - a.score));
      }
    } catch (error) {
      console.log('No leaderboard data yet or error loading:', error);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  const saveLeaderboard = async (newEntries: LeaderboardEntry[]) => {
    try {
      // Sort by score (highest first) and limit to top 100
      const sorted = newEntries.sort((a, b) => b.score - a.score).slice(0, MAX_ENTRIES);
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(sorted));
      setEntries(sorted);
    } catch (error) {
      console.error('Failed to save leaderboard:', error);
      alert('Failed to save to leaderboard. Please try again.');
    }
  };

  const submitScore = async (name?: string) => {
    const nameToUse = name || playerName.trim();
    if (!nameToUse || !currentScore) return;

    const newEntry: LeaderboardEntry = {
      name: nameToUse,
      totalTime: currentScore.totalTime,
      score: currentScore.score,
      heroClass: currentScore.heroClass,
      timestamp: Date.now()
    };

    await saveLeaderboard([...entries, newEntry]);
    setSubmitted(true);
  };

  const handleAdminLogin = () => {
    if (adminPassword === ADMIN_PASSWORD) {
      setAdminAuthenticated(true);
      setAdminPassword('');
    } else {
      alert('Incorrect password');
      setAdminPassword('');
    }
  };

  const resetLeaderboard = async () => {
    if (confirm('Are you sure you want to RESET the entire leaderboard? This cannot be undone!')) {
      try {
        localStorage.removeItem(LEADERBOARD_KEY);
        setEntries([]);
        alert('Leaderboard has been reset!');
        setAdminAuthenticated(false);
        setShowAdmin(false);
      } catch (error) {
        console.error('Failed to reset leaderboard:', error);
        alert('Failed to reset leaderboard.');
      }
    }
  };

  const deleteEntry = async (index: number) => {
    if (confirm('Delete this entry?')) {
      const newEntries = entries.filter((_, i) => i !== index);
      await saveLeaderboard(newEntries);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getRankColor = (rank: number) => {
    if (rank === 1) return 'text-yellow-400';
    if (rank === 2) return 'text-slate-300';
    if (rank === 3) return 'text-orange-400';
    return 'text-white';
  };

  const getRankEmoji = (rank: number) => {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return '';
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-800 border-2 border-slate-600 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-green-900 to-emerald-900 p-6 border-b-2 border-yellow-500/50 z-10">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl md:text-4xl text-yellow-400 font-bold drop-shadow-lg">🏆 GLOBAL LEADERBOARD</h2>
              <p className="text-slate-300 text-sm mt-1">Top Scores — Highest First</p>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white transition-colors text-2xl w-10 h-10 flex items-center justify-center rounded-full hover:bg-slate-700"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Submit Score Section - Only show if name wasn't pre-filled */}
          {currentScore && !currentScore.name && !submitted && (
            <div className="bg-green-900/30 border-2 border-green-500/50 rounded-xl p-6 mb-6">
              <h3 className="text-xl text-green-400 font-bold mb-4">🎉 You Completed All Stages!</h3>
              <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                <div className="bg-slate-900/50 p-3 rounded">
                  <div className="text-slate-400">Total Time</div>
                  <div className="text-2xl font-bold text-white">{formatTime(currentScore.totalTime)}</div>
                </div>
                <div className="bg-slate-900/50 p-3 rounded">
                  <div className="text-slate-400">Score</div>
                  <div className="text-2xl font-bold text-yellow-400">{currentScore.score}</div>
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value.slice(0, 20))}
                  placeholder="Enter your name"
                  className="flex-1 px-4 py-3 bg-slate-900 border-2 border-slate-700 rounded text-white placeholder-slate-500 focus:border-green-500 focus:outline-none"
                  maxLength={20}
                  onKeyPress={(e) => e.key === 'Enter' && submitScore()}
                />
                <button
                  onClick={() => submitScore()}
                  disabled={!playerName.trim()}
                  className={`px-6 py-3 rounded font-bold transition-all ${
                    playerName.trim()
                      ? 'bg-green-600 hover:bg-green-500 text-white shadow-lg hover:scale-105'
                      : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  SUBMIT
                </button>
              </div>
            </div>
          )}

          {submitted && (
            <div className="bg-green-900/30 border-2 border-green-500/50 rounded-xl p-4 mb-6 text-center">
              <div className="text-2xl mb-2">✅</div>
              <div className="text-green-400 font-bold">Score submitted successfully!</div>
            </div>
          )}

          {/* Leaderboard Table */}
          {loading ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-4 animate-bounce">⏳</div>
              <div className="text-slate-400">Loading leaderboard...</div>
            </div>
          ) : entries.length === 0 ? (
            <div className="text-center py-12 bg-slate-900/50 rounded-xl border border-slate-700">
              <div className="text-6xl mb-4">🌱</div>
              <div className="text-slate-400 text-lg">No entries yet!</div>
              <div className="text-slate-500 text-sm mt-2">Be the first to complete all 5 stages!</div>
            </div>
          ) : (
            <div className="space-y-2">
              {entries.map((entry, index) => {
                const rank = index + 1;
                const isTopThree = rank <= 3;
                return (
                  <div
                    key={index}
                    className={`flex items-center justify-between p-4 rounded-lg transition-all ${
                      isTopThree
                        ? 'bg-gradient-to-r from-yellow-900/30 to-orange-900/30 border-2 border-yellow-500/50'
                        : 'bg-slate-900/50 border border-slate-700 hover:bg-slate-900/70'
                    }`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      {/* Rank */}
                      <div className={`text-2xl font-bold w-12 text-center ${getRankColor(rank)}`}>
                        {getRankEmoji(rank) || `#${rank}`}
                      </div>

                      {/* Name & Class */}
                      <div className="flex-1 min-w-0">
                        <div className="text-white font-bold text-lg truncate">{entry.name}</div>
                        <div className="text-slate-400 text-xs">{entry.heroClass}</div>
                      </div>

                      {/* Time */}
                      <div className="text-right">
                        <div className="text-green-400 font-mono text-xl font-bold">
                          {formatTime(entry.totalTime)}
                        </div>
                        <div className="text-slate-500 text-xs">Score: {entry.score}</div>
                      </div>

                      {/* Admin Delete Button */}
                      {adminAuthenticated && (
                        <button
                          onClick={() => deleteEntry(index)}
                          className="ml-2 px-3 py-1 bg-red-600 hover:bg-red-500 text-white text-xs rounded transition-colors"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Admin Section */}
          <div className="mt-8 pt-6 border-t border-slate-700">
            {!showAdmin && !adminAuthenticated && (
              <button
                onClick={() => setShowAdmin(true)}
                className="text-slate-600 hover:text-slate-400 text-xs transition-colors"
              >
                Admin Access
              </button>
            )}

            {showAdmin && !adminAuthenticated && (
              <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
                <h4 className="text-slate-400 text-sm mb-3">Admin Login</h4>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="flex-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded text-white text-sm placeholder-slate-500 focus:border-yellow-500 focus:outline-none"
                    onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
                  />
                  <button
                    onClick={handleAdminLogin}
                    className="px-4 py-2 bg-yellow-600 hover:bg-yellow-500 text-white text-sm rounded font-bold transition-colors"
                  >
                    Login
                  </button>
                  <button
                    onClick={() => {
                      setShowAdmin(false);
                      setAdminPassword('');
                    }}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {adminAuthenticated && (
              <div className="bg-red-900/20 border-2 border-red-500/50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="text-red-400 font-bold mb-1">Admin Panel</h4>
                    <p className="text-slate-400 text-xs">You can delete individual entries or reset the entire leaderboard</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={resetLeaderboard}
                      className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-sm rounded font-bold transition-colors"
                    >
                      Reset All
                    </button>
                    <button
                      onClick={() => setAdminAuthenticated(false)}
                      className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
