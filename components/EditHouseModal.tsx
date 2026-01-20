
import React, { useState } from 'react';
import { X, Home, Hash } from 'lucide-react';
import { House } from '../types';

interface EditHouseModalProps {
  house: House;
  onClose: () => void;
  onSubmit: (id: string, name: string, totalRooms: number) => void;
}

const EditHouseModal: React.FC<EditHouseModalProps> = ({ house, onClose, onSubmit }) => {
  const [name, setName] = useState(house.name);
  const [rooms, setRooms] = useState<number>(house.totalRoomsAllowed);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit(house.id, name, rooms);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 sm:p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-t-[40px] sm:rounded-3xl bg-white p-8 pb-12 shadow-2xl animate-in slide-in-from-bottom duration-300">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-2xl font-black text-black">Edit Property</h3>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Update Details</p>
          </div>
          <button onClick={onClose} className="rounded-full p-2.5 text-slate-400 bg-slate-50">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Building Name</label>
            <div className="relative">
              <Home size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Skyline Towers"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm font-black text-black placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-black/5"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Room Capacity</label>
            <div className="relative">
              <Hash size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="number" required min="1"
                value={rooms}
                onChange={(e) => setRooms(parseInt(e.target.value))}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm font-black text-black focus:outline-none"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full rounded-2xl bg-black py-4 font-black text-white text-sm shadow-xl shadow-slate-200 active:scale-95 transition-all"
          >
            UPDATE PROPERTY
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditHouseModal;
