
import React, { useState } from 'react';
import { X, Hash, Phone, IndianRupee, Calendar, FileText } from 'lucide-react';
import { Room } from '../types';

interface EditRoomModalProps {
  room: Room;
  onClose: () => void;
  onSubmit: (roomId: string, data: Omit<Room, 'id' | 'payments'>) => void;
}

const EditRoomModal: React.FC<EditRoomModalProps> = ({ room, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: room.name,
    rentAmount: room.rentAmount,
    tenantPhone: room.tenantPhone,
    notes: room.notes || '',
    startDate: room.startDate
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.tenantPhone || formData.rentAmount <= 0) return;
    onSubmit(room.id, formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 sm:p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-t-[40px] sm:rounded-3xl bg-white p-6 pb-12 sm:pb-8 shadow-2xl animate-in slide-in-from-bottom duration-300">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-black text-black">Edit Room</h3>
            <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Update Details</p>
          </div>
          <button onClick={onClose} className="rounded-full p-2.5 text-slate-400 bg-slate-50">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1 col-span-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Room Identifier</label>
              <div className="relative">
                <Hash size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" required
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  placeholder="e.g. Suite 402"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm font-black text-black placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-black/5"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Rent (₹)</label>
              <div className="relative">
                <IndianRupee size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="number" required
                  value={formData.rentAmount || ''}
                  onChange={e => setFormData({...formData, rentAmount: parseInt(e.target.value)})}
                  placeholder="0.00"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm font-black text-black placeholder:text-slate-300 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Start Date</label>
              <div className="relative">
                <Calendar size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="date" required
                  value={formData.startDate}
                  onChange={e => setFormData({...formData, startDate: e.target.value})}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-[12px] font-black text-black focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1 col-span-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Mobile Number</label>
              <div className="relative">
                <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="tel" required
                  value={formData.tenantPhone}
                  onChange={e => setFormData({...formData, tenantPhone: e.target.value})}
                  placeholder="+91"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm font-black text-black placeholder:text-slate-300 focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1 col-span-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Internal Notes</label>
              <div className="relative">
                <FileText size={16} className="absolute left-4 top-5 text-slate-400" />
                <textarea 
                  rows={2}
                  value={formData.notes}
                  onChange={e => setFormData({...formData, notes: e.target.value})}
                  placeholder="e.g. Preferred contact method, specific requirements..."
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm font-black text-black placeholder:text-slate-300 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full rounded-2xl bg-black py-4 font-black text-white text-sm shadow-xl shadow-slate-200 active:scale-95 transition-all mt-4"
          >
            UPDATE UNIT
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditRoomModal;
