import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

interface LeaderboardEntry {
  id?: number;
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

const ADMIN_PASSWORD = 'biodiversity2024'; // Change this!
const MAX_ENTRIES = 100;

const Leaderboard: React.FC<LeaderboardProps> = ({ onClose, currentScore }) => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);

  // Load leaderboard from Supabase
  useEffect(() => {
    loadLeaderboard();
  }, []);

  // Auto-submit if currentScore has a name
  useEffect(() => {
    if (currentScore && currentScore.name && !submitted) {
      submitScore(currentScore.name);
    }
  }, [currentScore]);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('leaderboard')
        .select('*')
        .order('total_time', { ascending: true })
        .limit(MAX_ENTRIES);

      if (error) throw error;

      if (data) {
        // Convert snake_case from database to camelCase for frontend
        const formattedData = data.map((entry: any) => ({
          id: entry.id,
          name: entry.name,
          totalTime: entry.total_time,
          score: entry.score,
          heroClass: entry.hero_class,
          timestamp: new Date(entry.created_at).getTime()
        }));
        setEntries(formattedData);
      }
    } catch (error) {
      console.error('Error loading leaderboard:', error);
      alert('Failed to load leaderboard. Please check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const submitScore = async (name?: string) => {
    const nameToUse = name || playerName.trim();
    if (!nameToUse || !currentScore) return;

    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('leaderboard')
        .insert([
          {
            name: nameToUse,
            total_time: currentScore.totalTime,
            score: currentScore.score,
            hero_class: currentScore.heroClass
          }
        ])
        .select();

      if (error) throw error;

      setSubmitted(true);
      await loadLeaderboard(); // Refresh the leaderboard
      setPlayerName('');
    } catch (error) {
      console.error('Error submitting score:', error);
      alert('Failed to submit score. Please try again.');
      setLoading(false);
    }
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
        const { error } = await supabase
          .from('leaderboard')
          .delete()
          .neq('id', 0); // Delete all entries

        if (error) throw error;

        setEntries([]);
        alert('Leaderboard has been reset!');
        setAdminAuthenticated(false);
        setShowAdmin(false);
        await loadLeaderboard();
      } catch (error) {
        console.error('Failed to reset leaderboard:', error);
        alert('Failed to reset leaderboard.');
      }
    }
  };

  const deleteEntry = async (id?: number) => {
    if (!id) return;
    
    if (confirm('Delete this entry?')) {
      try {
        const { error} = await supabase
          .from('leaderboard')
          .delete()
          .eq('id', id);

        if (error) throw error;

        await loadLeaderboard();
      } catch (error) {
        console.error('Failed to delete entry:', error);
        alert('Failed to delete entry.');
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-slate-800 border-4 border-yellow-500/50 rounded-xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-yellow-600 to-yellow-500 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🏆</span>
            <h2 className="text-2xl font-bold text-white">GLOBAL LEADERBOARD</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-yellow-200 text-2xl font-bold transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Submit Score Section */}
        {currentScore && !submitted && (
          <div className="bg-green-900/30 border-b-2 border-green-500/30 p-4">
            <div className="text-center mb-3">
              <p className="text-green-400 font-semibold text-lg">🎉 Great job completing the game!</p>
              <p className="text-slate-300 text-sm">Submit your score to the global leaderboard</p>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter your name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && submitScore()}
                className="flex-1 px-4 py-2 bg-slate-700 text-white rounded border-2 border-slate-600 focus:border-green-500 outline-none"
                maxLength={20}
                autoFocus
              />
              <button
                onClick={() => submitScore()}
                disabled={!playerName.trim() || loading}
                className={`px-6 py-2 font-bold rounded transition-all ${
                  playerName.trim() && !loading
                    ? 'bg-green-600 hover:bg-green-500 text-white cursor-pointer'
                    : 'bg-slate-600 text-slate-400 cursor-not-allowed'
                }`}
              >
                {loading ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </div>
        )}

        {/* Success Message */}
        {submitted && (
          <div className="bg-green-900/30 border-b-2 border-green-500/50 p-4">
            <div className="flex items-center justify-center gap-2 text-green-400">
              <span className="text-2xl">✅</span>
              <span className="font-semibold">Score submitted successfully!</span>
            </div>
          </div>
        )}

        {/* Leaderboard Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading && entries.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">⏳</div>
              <p className="text-slate-400">Loading leaderboard...</p>
            </div>
          ) : entries.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">🌱</div>
              <p className="text-slate-400 font-semibold">No entries yet!</p>
              <p className="text-slate-500 text-sm">Be the first to complete all 5 stages!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {entries.map((entry, index) => (
                <div
                  key={entry.id || index}
                  className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                    index === 0
                      ? 'bg-yellow-900/30 border-2 border-yellow-500/50'
                      : index === 1
                      ? 'bg-slate-700/50 border-2 border-slate-500/50'
                      : index === 2
                      ? 'bg-orange-900/30 border-2 border-orange-700/50'
                      : 'bg-slate-700/30 border border-slate-600/30 hover:bg-slate-700/50'
                  }`}
                >
                  {/* Rank */}
                  <div className="text-center min-w-[40px]">
                    {index === 0 && <span className="text-2xl">🥇</span>}
                    {index === 1 && <span className="text-2xl">🥈</span>}
                    {index === 2 && <span className="text-2xl">🥉</span>}
                    {index > 2 && (
                      <span className="text-slate-400 font-bold">#{index + 1}</span>
                    )}
                  </div>

                  {/* Player Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold">{entry.name}</span>
                      <span className="text-xs text-slate-500 font-mono">{entry.heroClass}</span>
                    </div>
                    <div className="flex gap-3 text-xs text-slate-400 mt-1">
                      <span>⏱️ {formatTime(entry.totalTime)}</span>
                      <span>⭐ {entry.score}</span>
                    </div>
                  </div>

                  {/* Admin Delete Button */}
                  {adminAuthenticated && (
                    <button
                      onClick={() => deleteEntry(entry.id)}
                      className="px-3 py-1 bg-red-600 hover:bg-red-500 text-white text-xs rounded transition-colors"
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-slate-700 p-4">
          {!showAdmin ? (
            <button
              onClick={() => setShowAdmin(true)}
              className="w-full text-slate-500 hover:text-slate-300 text-sm transition-colors"
            >
              Admin Access
            </button>
          ) : !adminAuthenticated ? (
            <div className="space-y-2">
              <input
                type="password"
                placeholder="Admin Password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
                className="w-full px-4 py-2 bg-slate-700 text-white rounded border-2 border-slate-600 focus:border-yellow-500 outline-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleAdminLogin}
                  className="flex-1 bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-2 rounded transition-colors"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    setShowAdmin(false);
                    setAdminPassword('');
                  }}
                  className="flex-1 bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 rounded transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-3">
              <h3 className="text-red-400 font-bold mb-2 text-center">Admin Panel</h3>
              <p className="text-slate-400 text-xs mb-3 text-center">
                You can delete individual entries or reset the entire leaderboard
              </p>
              <div className="flex gap-2">
                <button
                  onClick={resetLeaderboard}
                  className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-2 rounded transition-colors"
                >
                  Reset All
                </button>
                <button
                  onClick={() => {
                    setAdminAuthenticated(false);
                    setShowAdmin(false);
                  }}
                  className="flex-1 bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 rounded transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
