import React from 'react';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';

const GameCard = ({ title, description, icon: Icon, color, to, locked }) => {
    return (
        <Link
            to={locked ? '#' : to}
            className={`block relative group overflow-hidden rounded-[2rem] transition-all duration-300 hover:scale-[1.03] ${locked ? 'opacity-75 cursor-not-allowed grayscale' : 'cursor-pointer'}`}
        >
            <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-90 transition-opacity group-hover:opacity-100`} />

            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-20 pattern-dots-md" />

            <div className="relative p-6 h-full flex flex-col items-center text-center text-white z-10">
                <div className="bg-white/20 p-4 rounded-full mb-4 backdrop-blur-sm shadow-inner-lg group-hover:rotate-12 transition-transform duration-300">
                    <Icon className="h-10 w-10 text-white drop-shadow-md" />
                </div>

                <h3 className="text-xl font-comic font-bold mb-2 drop-shadow-sm leading-tight">{title}</h3>
                <p className="text-sm font-medium text-white/90 mb-4 line-clamp-2 leading-snug">{description}</p>

                <div className="mt-auto">
                    {locked ? (
                        <div className="bg-black/20 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2">
                            🔒 Locked
                        </div>
                    ) : (
                        <div className="bg-white text-slate-800 px-6 py-2 rounded-full font-bold text-sm shadow-lg transform group-hover:scale-110 transition-transform flex items-center gap-2">
                            <Play className="h-4 w-4 fill-current" /> Play
                        </div>
                    )}
                </div>
            </div>

            {/* Shine Effect */}
            <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-20 group-hover:animate-shine" />
        </Link>
    );
};

export default GameCard;
