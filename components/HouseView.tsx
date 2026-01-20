
import React, { useState, useRef } from 'react';
import { House, Room, PaymentStatus, PaymentMethod, PaymentRecord } from '../types';
import { 
  ChevronLeft, 
  Plus, 
  Phone, 
  IndianRupee, 
  CheckCircle, 
  XCircle, 
  ExternalLink,
  CreditCard,
  Banknote,
  FileText,
  BarChart3,
  ChevronRight,
  History,
  Edit2,
  Check,
  Trash2,
  Download
} from 'lucide-react';
import html2canvas from 'html2canvas';
import AddRoomModal from './AddRoomModal';

interface HouseViewProps {
  house: House;
  onBack: () => void;
  onAddRoom: (houseId: string, room: Omit<Room, 'id' | 'payments'>) => void;
  onUpdatePayment: (houseId: string, roomId: string, monthKey: string, record: PaymentRecord) => void;
  onUpdateNote: (houseId: string, roomId: string, note: string) => void;
  onDeleteHouse: (houseId: string) => void;
  onDeleteRoom: (houseId: string, roomId: string) => void;
  onEditRoom: (houseId: string, roomId: string) => void;
}

const HouseView: React.FC<HouseViewProps> = ({ house, onBack, onAddRoom, onUpdatePayment, onUpdateNote, onDeleteHouse, onDeleteRoom, onEditRoom }) => {
  const [isAddRoomModalOpen, setIsAddRoomModalOpen] = useState(false);
  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey);

  const stats = React.useMemo(() => {
    let totalExpected = 0;
    let totalCollected = 0;
    let paidCount = 0;

    house.rooms.forEach(room => {
      totalExpected += room.rentAmount;
      const p = room.payments[selectedMonth];
      if (p?.status === PaymentStatus.PAID) {
        // For partial payments, use paidAmount; for full payments, use rentAmount
        const actualPaid = p.paidAmount || room.rentAmount;
        totalCollected += actualPaid;
        paidCount++;
      }
    });

    return { 
      totalExpected, 
      totalCollected, 
      pending: totalExpected - totalCollected,
      paidCount,
      unpaidCount: house.rooms.length - paidCount
    };
  }, [house.rooms, selectedMonth]);

  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setMonth(i);
    return {
      label: d.toLocaleString('default', { month: 'short' }),
      key: `${new Date().getFullYear()}-${String(i + 1).padStart(2, '0')}`
    };
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center gap-1 text-black font-black text-sm bg-white px-3 py-1.5 rounded-xl border border-slate-100 shadow-sm"
        >
          <ChevronLeft size={20} />
          Back
        </button>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => onDeleteHouse(house.id)}
            className="p-2.5 rounded-full bg-red-50 text-red-600 shadow-sm hover:bg-red-100 transition-colors"
          >
            <Trash2 size={18} />
          </button>
          <button 
            onClick={() => setIsAddRoomModalOpen(true)}
            disabled={house.rooms.length >= house.totalRoomsAllowed}
            className="rounded-full bg-black p-2.5 text-white shadow-xl active:scale-95 disabled:opacity-20"
          >
            <Plus size={20} />
          </button>
        </div>
      </div>

      <header className="px-1">
        <h2 className="text-3xl font-black text-black">{house.name}</h2>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[10px] font-black uppercase text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
            {house.rooms.length} OF {house.totalRoomsAllowed} UNITS OCCUPIED
          </span>
        </div>
      </header>

      {/* Property Analysis Card */}
      <div className="overflow-hidden rounded-3xl bg-white border border-slate-100 shadow-sm">
        <div className="h-2 w-full bg-green-600"></div>
        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="text-xl font-black text-black">Monthly Snapshot</h4>
                <select 
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="text-[10px] font-black text-blue-600 bg-blue-50 border-none rounded-lg px-2 py-1 outline-none uppercase tracking-tighter"
                >
                  {months.map(m => <option key={m.key} value={m.key}>{m.label}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-1 font-black text-black mt-1">
                 <IndianRupee size={16} className="text-slate-500" />
                 <span className="text-2xl">{stats.totalExpected}</span>
                 <span className="text-[10px] text-slate-500 uppercase ml-1">Total Target</span>
              </div>
            </div>
            <div className="rounded-xl p-2 bg-green-50 text-green-600">
               <BarChart3 size={24} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-xl bg-slate-50 p-4 border border-slate-100">
               <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-white p-2 text-blue-600 shadow-sm">
                    <CheckCircle size={18} />
                  </div>
                  <div>
                     <span className="block text-[10px] font-black uppercase text-slate-500">Collected</span>
                     <span className="text-sm font-black text-black">₹ {stats.totalCollected}</span>
                  </div>
               </div>
               <span className="text-[10px] font-black bg-white px-2 py-1 rounded-lg text-green-600 shadow-sm">{stats.paidCount} Paid</span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-red-50 p-4 border border-red-100">
               <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-white p-2 text-red-600 shadow-sm">
                    <XCircle size={18} />
                  </div>
                  <div>
                     <span className="block text-[10px] font-black uppercase text-red-500">Pending</span>
                     <span className="text-sm font-black text-black">₹ {stats.pending}</span>
                  </div>
               </div>
               <span className="text-[10px] font-black bg-white px-2 py-1 rounded-lg text-red-600 shadow-sm">{stats.unpaidCount} Unpaid</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-black text-black uppercase tracking-widest px-1">Unit List</h3>
        {house.rooms.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-3xl border border-slate-100 shadow-sm">
            <p className="text-sm text-slate-400 font-bold uppercase tracking-widest">No rooms added</p>
          </div>
        ) : (
          house.rooms.map(room => (
            <RoomCard 
              key={room.id} 
              room={room} 
              monthKey={selectedMonth}
              onUpdateStatus={(record, mKey) => onUpdatePayment(house.id, room.id, mKey || selectedMonth, record)}
              onUpdateNote={(note) => onUpdateNote(house.id, room.id, note)}
              onDeleteRoom={() => onDeleteRoom(house.id, room.id)}
              onEditRoom={() => onEditRoom(house.id, room.id)}
            />
          ))
        )}
      </div>

      {isAddRoomModalOpen && (
        <AddRoomModal 
          onClose={() => setIsAddRoomModalOpen(false)}
          onSubmit={(data) => onAddRoom(house.id, data)}
        />
      )}
    </div>
  );
};

const RoomCard: React.FC<{ 
  room: Room, 
  monthKey: string, 
  onUpdateStatus: (record: PaymentRecord, mKey?: string) => void,
  onUpdateNote: (note: string) => void,
  onDeleteRoom: () => void,
  onEditRoom: () => void
}> = ({ room, monthKey, onUpdateStatus, onUpdateNote, onDeleteRoom, onEditRoom }) => {
  const currentPayment = room.payments[monthKey] || { status: PaymentStatus.UNPAID };
  const isPaid = currentPayment.status === PaymentStatus.PAID;
  const [historyYear, setHistoryYear] = useState(new Date().getFullYear());
  const [showHistory, setShowHistory] = useState(false);
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [noteValue, setNoteValue] = useState(room.notes || "");
  const sheetRef = useRef<HTMLDivElement>(null);

  const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const handleSaveNote = () => {
    onUpdateNote(noteValue);
    setIsEditingNote(false);
  };

  const downloadRoomOverview = async () => {
    const element = sheetRef.current;
    if (!element) {
      alert('Please expand the annual sheet first before downloading');
      return;
    }

    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
        useCORS: true
      });
      
      const link = document.createElement('a');
      link.download = `${room.name.replace(/\s+/g, '_')}_Annual_Sheet_${historyYear}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Failed to download overview:', error);
      alert('Failed to download overview. Please try again.');
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl bg-white border border-slate-100 shadow-sm">
      <div className={`h-2.5 w-full ${isPaid ? 'bg-green-500' : 'bg-red-500'}`}></div>
      
      <div className="p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h4 className="text-xl font-black text-black">{room.name}</h4>
            <div className="flex items-center gap-1 font-black text-black">
               <IndianRupee size={16} className="text-slate-500" />
               <span className="text-xl">{room.rentAmount}</span>
               <span className="text-[10px] text-slate-500 font-bold uppercase ml-1">Rent</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2">
              <button
                onClick={onEditRoom}
                className="p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
              >
                <Edit2 size={16} />
              </button>
              <button
                onClick={onDeleteRoom}
                className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
              >
                <Trash2 size={16} />
              </button>
              <div className={`rounded-2xl p-2 ${isPaid ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                {isPaid ? <CheckCircle size={22} /> : <XCircle size={22} />}
              </div>
            </div>
          </div>
        </div>

        {/* Notes Section with Editing capability */}
        <div className="flex items-start gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-100 group relative">
           <FileText size={18} className="shrink-0 text-slate-600" />
           <div className="space-y-0.5 w-full">
              <div className="flex items-center justify-between">
                <span className="block text-[10px] font-black uppercase text-slate-500 tracking-widest">Internal Unit Notes</span>
                {!isEditingNote ? (
                  <button onClick={() => setIsEditingNote(true)} className="text-slate-400 hover:text-black">
                    <Edit2 size={12} />
                  </button>
                ) : (
                  <button onClick={handleSaveNote} className="text-green-600 hover:text-green-700">
                    <Check size={14} />
                  </button>
                )}
              </div>
              
              {isEditingNote ? (
                <textarea 
                  value={noteValue}
                  onChange={e => setNoteValue(e.target.value)}
                  autoFocus
                  className="w-full mt-1 bg-white border border-slate-200 rounded-xl p-2 text-xs font-bold text-black focus:outline-none focus:ring-2 focus:ring-black/5"
                  rows={2}
                  placeholder="Type unit note here..."
                />
              ) : (
                <p className="text-xs font-bold text-black leading-tight break-words">
                  {room.notes || "No notes available. Tap edit icon to write."}
                </p>
              )}
           </div>
        </div>

        {/* Excel-Style Year Grid */}
        <div className="space-y-3">
          <button 
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center justify-between w-full bg-slate-900 text-white rounded-2xl px-5 py-4 shadow-lg active:scale-95 transition-all"
          >
            <div className="flex items-center gap-3">
              <History size={18} />
              <span className="text-xs font-black uppercase tracking-widest">Annual Sheet ({historyYear})</span>
            </div>
            <ChevronRight size={18} className={`transition-transform duration-300 ${showHistory ? 'rotate-90' : ''}`} />
          </button>

          {showHistory && (
            <div ref={sheetRef} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 animate-in slide-in-from-top-4 duration-300">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-black text-slate-500 uppercase">Spreadsheet Mode</span>
                <div className="flex items-center gap-2">
                   <button 
                     onClick={downloadRoomOverview}
                     className="p-1.5 bg-green-50 text-green-600 rounded-md border border-green-200 hover:bg-green-100 transition-colors"
                     title="Download Annual Sheet"
                   >
                     <Download size={14}/>
                   </button>
                   <button onClick={() => setHistoryYear(historyYear - 1)} className="p-1 bg-white rounded-md border border-slate-200 text-black"><ChevronLeft size={14}/></button>
                   <span className="text-xs font-black text-black w-10 text-center">{historyYear}</span>
                   <button onClick={() => setHistoryYear(historyYear + 1)} className="p-1 bg-white rounded-md border border-slate-200 text-black"><ChevronRight size={14}/></button>
                </div>
              </div>
              
              {/* The Spreadsheet Grid */}
              <div className="grid grid-cols-4 gap-2">
                {monthLabels.map((label, index) => {
                  const mKey = `${historyYear}-${String(index + 1).padStart(2, '0')}`;
                  const p = room.payments[mKey];
                  const mPaid = p?.status === PaymentStatus.PAID;
                  const hasBalance = p?.balanceAmount && p.balanceAmount > 0;
                  const isCurrent = mKey === monthKey;
                  
                  return (
                    <button
                      key={label}
                      onClick={() => onUpdateStatus(
                        { status: mPaid ? PaymentStatus.UNPAID : PaymentStatus.PAID, method: mPaid ? undefined : PaymentMethod.CASH, paymentDate: new Date().toISOString() },
                        mKey
                      )}
                      className={`flex flex-col items-center justify-center p-2 rounded-xl border transition-all ${
                        mPaid 
                        ? hasBalance 
                          ? 'bg-red-600 border-red-700 text-white shadow-sm' // Partial payment - red
                          : 'bg-green-600 border-green-700 text-white shadow-sm' // Full payment - green
                        : 'bg-white border-slate-200 text-black' // Unpaid - white
                      } ${isCurrent ? 'ring-2 ring-blue-500 ring-offset-1' : ''}`}
                    >
                      <span className="text-[10px] font-black uppercase">{label}</span>
                      <div className="mt-1 flex flex-col items-center">
                        {mPaid ? (
                          hasBalance ? (
                            // Show balance info for partial payments - same size as month label
                            <div className="text-center">
                              <div className="text-[10px] font-black uppercase">{p.balanceAmount}</div>
                            </div>
                          ) : (
                            <CheckCircle size={10}/>
                          )
                        ) : (
                          <div className="h-2.5 w-2.5 rounded-full border border-slate-300"></div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 border border-slate-100">
             <div className="flex items-center gap-3">
                <div className="rounded-xl bg-white p-2.5 text-slate-400 shadow-sm border border-slate-100">
                  <Phone size={18} />
                </div>
                <div>
                   <span className="block text-[9px] font-black uppercase text-slate-500 tracking-widest">Mobile</span>
                   <a href={`tel:${room.tenantPhone}`} className="text-sm font-black text-black">
                     {room.tenantPhone}
                   </a>
                </div>
             </div>
             <a href={`tel:${room.tenantPhone}`} className="text-blue-600 p-2.5 bg-blue-50 rounded-xl border border-blue-100">
               <ExternalLink size={20} />
             </a>
          </div>

          {!isPaid ? (
            <div className="grid grid-cols-2 gap-3 pt-1">
               <button 
                onClick={() => onUpdateStatus({ status: PaymentStatus.PAID, method: PaymentMethod.CASH, paymentDate: new Date().toISOString() })}
                className="flex items-center justify-center gap-2 rounded-2xl bg-green-600 py-4 text-xs font-black text-white active:scale-95 shadow-lg shadow-green-100"
              >
                <Banknote size={18} /> CASH
              </button>
              <button 
                onClick={() => onUpdateStatus({ status: PaymentStatus.PAID, method: PaymentMethod.ONLINE, paymentDate: new Date().toISOString() })}
                className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 py-4 text-xs font-black text-white active:scale-95 shadow-lg shadow-blue-100"
              >
                <CreditCard size={18} /> ONLINE
              </button>
            </div>
          ) : (
            <button 
              onClick={() => onUpdateStatus({ status: PaymentStatus.UNPAID })}
              className="w-full rounded-2xl border border-slate-200 bg-white py-4 text-[11px] font-black text-slate-500 uppercase tracking-widest active:scale-98 transition-all"
            >
              Clear Current Payment
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default HouseView;
