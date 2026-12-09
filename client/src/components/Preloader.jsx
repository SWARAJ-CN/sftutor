import React from 'react';

const Preloader = () => {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-[#08080f]">
      <div className="flex w-64 flex-col items-center justify-center gap-4">
        <div className="relative flex h-14 w-14 items-center justify-center">
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 opacity-30 blur-xl" />
          <div className="h-11 w-11 animate-spin rounded-full border-[3px] border-indigo-400/20 border-t-indigo-400" />
        </div>
        <p className="animate-pulse text-xs tracking-wide text-zinc-400">
          Setting up your study table…
        </p>
      </div>
    </div>
  );
};

export default Preloader;
