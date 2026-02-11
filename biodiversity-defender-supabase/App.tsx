import React from 'react';
import GameContainer from './components/GameContainer';

const App: React.FC = () => {
  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-slate-900 p-2 md:p-4">
      <GameContainer />
    </div>
  );
};

export default App;
