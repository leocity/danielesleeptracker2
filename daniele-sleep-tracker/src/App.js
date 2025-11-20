import React, { useState, useEffect } from 'react';
import { Moon, Sun, Zap, Award, AlertCircle } from 'lucide-react';

const DaniSleepApp = () => {
  const [todayBedtime, setTodayBedtime] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [reaction, setReaction] = useState(null);
  const [shake, setShake] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  
  useEffect(() => {
    loadData();
  }, []);
  
  const loadData = async () => {
    try {
      const result = await window.storage.get('daniele-bedtime-history');
      if (result && result.value) {
        const data = JSON.parse(result.value);
        setHistory(data);
        
        // Check if already submitted today
        const today = new Date().toDateString();
        const todayEntry = data.find(entry => new Date(entry.date).toDateString() === today);
        if (todayEntry) {
          setTodayBedtime(todayEntry.time);
          setHasSubmitted(true);
          setReaction(getReaction(todayEntry.time));
        }
      }
    } catch (error) {
      console.log('No previous data found');
    }
  };
  
  const saveData = async (newEntry) => {
    try {
      const today = new Date().toDateString();
      const filteredHistory = history.filter(entry => 
        new Date(entry.date).toDateString() !== today
      );
      const updatedHistory = [...filteredHistory, newEntry].slice(-30);
      await window.storage.set('daniele-bedtime-history', JSON.stringify(updatedHistory));
      setHistory(updatedHistory);
    } catch (error) {
      console.error('Error saving:', error);
    }
  };
  
  const getReaction = (time) => {
    if (!time) return null;
    
    const hour = parseInt(time.split(':')[0]);
    const minute = parseInt(time.split(':')[1]);
    
    if (hour >= 19 && hour <= 20) {
      return {
        emoji: '👴',
        title: 'MODALITÀ NONNO ATTIVATA',
        message: 'Daniele si è addormentato prima dei bambini dell\'asilo!',
        subtitle: 'Prossimo step: la pennichella alle 14',
        color: 'from-orange-500 to-red-600',
        achievement: '🏆 Achievement: Pensionato Precoce'
      };
    }
    
    if (hour === 21 || hour === 22) {
      return {
        emoji: '😴',
        title: 'LA CALABRIA CHIAMA',
        message: 'L\'ora di nanna della buonanotte sta arrivando',
        subtitle: 'Domani sveglia alle 5 per i reel, ovviamente',
        color: 'from-purple-500 to-pink-600',
        achievement: '📱 Bonus: Reel Mode Ready'
      };
    }
    
    if (hour >= 23 || hour <= 1) {
      return {
        emoji: '🎉',
        title: 'INCREDIBILE!',
        message: 'Daniele è ancora sveglio come una persona normale!',
        subtitle: 'Qualcuno chiami i giornali',
        color: 'from-green-500 to-blue-600',
        achievement: '⭐ Raro: Nottambulo'
      };
    }
    
    if (hour >= 2 && hour <= 4) {
      return {
        emoji: '🌙',
        title: 'BREAKING NEWS',
        message: 'DANIELE HA SUPERATO LA MEZZANOTTE',
        subtitle: 'I reel possono aspettare per una volta',
        color: 'from-indigo-600 to-purple-700',
        achievement: '🎖️ Leggendario: Notte Fonda'
      };
    }
    
    return {
      emoji: '😐',
      title: 'ORARIO STANDARD DANIELE',
      message: 'Tutto nella norma per il nostro calabrese preferito',
      subtitle: 'Prevedibile come sempre',
      color: 'from-gray-500 to-gray-700',
      achievement: '💤 Basic: Routine Classica'
    };
  };
  
  const handleSubmit = () => {
    if (!todayBedtime) return;
    
    setShake(true);
    setTimeout(() => setShake(false), 500);
    
    const reactionData = getReaction(todayBedtime);
    setReaction(reactionData);
    setHasSubmitted(true);
    
    const entry = {
      date: new Date().toISOString(),
      time: todayBedtime,
      reaction: reactionData.title
    };
    
    saveData(entry);
  };
  
  const handleReset = () => {
    setTodayBedtime('');
    setHasSubmitted(false);
    setReaction(null);
  };
  
  const getStreak = () => {
    if (history.length < 2) return 0;
    
    const sorted = [...history].sort((a, b) => new Date(b.date) - new Date(a.date));
    let streak = 0;
    let currentDate = new Date();
    
    for (let entry of sorted) {
      const entryDate = new Date(entry.date);
      const diffDays = Math.floor((currentDate - entryDate) / (1000 * 60 * 60 * 24));
      
      if (diffDays === streak) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  };
  
  const getNonnoCount = () => {
    return history.filter(entry => {
      const hour = parseInt(entry.time.split(':')[0]);
      return hour >= 19 && hour <= 20;
    }).length;
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-20 left-20 w-64 h-64 bg-purple-500 rounded-full filter blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-pink-500 rounded-full filter blur-3xl animate-pulse delay-1000"></div>
      </div>
      
      <div className="max-w-2xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="text-6xl mb-4 animate-bounce">🌙</div>
          <h1 className="text-5xl font-black text-white mb-2 drop-shadow-lg">
            DANIELE SLEEP SHAME
          </h1>
          <p className="text-purple-300 text-lg">
            Il giudizio quotidiano del sonno del nostro amico calabrese
          </p>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20">
            <div className="flex items-center gap-2 mb-1">
              <Zap className="w-5 h-5 text-yellow-400" />
              <span className="text-white/80 text-sm">Streak</span>
            </div>
            <div className="text-3xl font-bold text-white">{getStreak()} giorni</div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20">
            <div className="flex items-center gap-2 mb-1">
              <Award className="w-5 h-5 text-orange-400" />
              <span className="text-white/80 text-sm">Modalità Nonno</span>
            </div>
            <div className="text-3xl font-bold text-white">{getNonnoCount()}x</div>
          </div>
        </div>
        
        {!hasSubmitted ? (
          /* Input Section */
          <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 mb-6">
            <div className="text-center mb-6">
              <Moon className="w-16 h-16 text-purple-400 mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-white mb-2">
                A che ora è andato a nanna Daniele?
              </h2>
              <p className="text-purple-300">
                Prepariamoci a giudicarlo insieme
              </p>
            </div>
            
            <div className="space-y-4">
              <input
                type="time"
                value={todayBedtime}
                onChange={(e) => setTodayBedtime(e.target.value)}
                className="w-full p-6 text-3xl text-center rounded-2xl bg-white/20 text-white border-2 border-white/30 focus:border-pink-500 focus:outline-none focus:ring-4 focus:ring-pink-500/50 transition-all"
              />
              
              <button
                onClick={handleSubmit}
                disabled={!todayBedtime}
                className={`w-full py-6 rounded-2xl font-black text-xl text-white transition-all transform ${
                  todayBedtime 
                    ? 'bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-700 hover:to-purple-700 hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl' 
                    : 'bg-gray-600 cursor-not-allowed opacity-50'
                }`}
              >
                🎯 GIUDICA DANIELE!
              </button>
            </div>
          </div>
        ) : (
          /* Reaction Section */
          <div className={`${shake ? 'animate-shake' : ''}`}>
            <div className={`bg-gradient-to-br ${reaction.color} rounded-3xl p-8 border-4 border-white/30 mb-6 shadow-2xl transform transition-all`}>
              <div className="text-center">
                <div className="text-8xl mb-4 animate-bounce">{reaction.emoji}</div>
                <h2 className="text-4xl font-black text-white mb-3 drop-shadow-lg">
                  {reaction.title}
                </h2>
                <p className="text-2xl text-white/90 font-bold mb-2">
                  {reaction.message}
                </p>
                <p className="text-lg text-white/70 italic mb-6">
                  {reaction.subtitle}
                </p>
                
                <div className="bg-black/30 backdrop-blur-sm rounded-xl p-4 mb-6 border border-white/20">
                  <div className="text-yellow-400 text-sm font-semibold mb-1">ACHIEVEMENT UNLOCKED</div>
                  <div className="text-white text-xl font-bold">{reaction.achievement}</div>
                </div>
                
                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 mb-4">
                  <div className="text-white/70 text-sm mb-1">Orario registrato</div>
                  <div className="text-white text-3xl font-black">{todayBedtime}</div>
                </div>
                
                <button
                  onClick={handleReset}
                  className="w-full py-4 rounded-xl font-bold text-white bg-white/20 hover:bg-white/30 transition-all border border-white/30"
                >
                  ✏️ Modifica (ops, sbagliato?)
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* History Toggle */}
        {history.length > 0 && (
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-4 border border-white/20">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="w-full flex items-center justify-between text-white font-semibold"
            >
              <span>📊 Storico delle vergogne</span>
              <span className="text-2xl">{showHistory ? '▼' : '▶'}</span>
            </button>
            
            {showHistory && (
              <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
                {[...history].reverse().map((entry, idx) => (
                  <div key={idx} className="bg-white/5 rounded-xl p-3 border border-white/10">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="text-white/60 text-xs">
                          {new Date(entry.date).toLocaleDateString('it-IT', { 
                            weekday: 'short', 
                            day: 'numeric', 
                            month: 'short' 
                          })}
                        </div>
                        <div className="text-white font-bold text-lg">{entry.time}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-purple-300 text-sm">{entry.reaction}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        
        {/* Footer */}
        <div className="text-center mt-8 text-white/50 text-sm">
          <p>💜 Fatto con amore (e sarcasmo) per Daniele</p>
          <p className="mt-1">Powered by Discord Friends™</p>
        </div>
      </div>
      
      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px) rotate(-5deg); }
          75% { transform: translateX(10px) rotate(5deg); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default DaniSleepApp;