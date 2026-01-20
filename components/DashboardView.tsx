
import React, { useMemo, useState, useRef } from 'react';
import { House, PaymentStatus, PaymentMethod } from '../types';
import { CheckCircle, XCircle, Home, Plus, IndianRupee, PieChart, History, ChevronRight, ChevronLeft, Table as TableIcon, Trash2, Edit2, Download, CreditCard, Banknote, X } from 'lucide-react';
import html2canvas from 'html2canvas';
import { calculateFinalAmount, validateBalanceInput } from '../utils/paymentCalculations';

interface DashboardViewProps {
  houses: House[];
  onViewHouse: (id: string) => void;
  onAddHouse: () => void;
  onDeleteHouse: (id: string) => void;
  onEditHouse: (id: string) => void;
  onUpdatePayment: (houseId: string, roomId: string, monthKey: string, status: PaymentStatus, method?: PaymentMethod, balanceAmount?: number, paidAmount?: number) => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({ houses, onViewHouse, onAddHouse, onDeleteHouse, onEditHouse, onUpdatePayment }) => {
  const currentMonthKey = new Date().toISOString().slice(0, 7);
  const [expandedSheets, setExpandedSheets] = useState<Record<string, boolean>>({});
  const [sheetYear, setSheetYear] = useState(new Date().getFullYear());
  const [sheetZoom, setSheetZoom] = useState<Record<string, number>>({});
  const sheetRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [paymentPopup, setPaymentPopup] = useState<{
    houseId: string;
    roomId: string;
    monthKey: string;
    roomName: string;
    rentAmount: number;
    isPaid: boolean;
    existingBalance?: number;
  } | null>(null);
  
  // Balance tracking state
  const [balanceInput, setBalanceInput] = useState<string>('');
  const [calculatedFinal, setCalculatedFinal] = useState<number>(0);
  const [validationError, setValidationError] = useState<string>('');

  const toggleSheet = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setExpandedSheets(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleZoomIn = (e: React.MouseEvent, houseId: string) => {
    e.stopPropagation();
    setSheetZoom(prev => ({ ...prev, [houseId]: Math.min((prev[houseId] || 1) + 0.1, 2) }));
  };

  const handleZoomOut = (e: React.MouseEvent, houseId: string) => {
    e.stopPropagation();
    setSheetZoom(prev => ({ ...prev, [houseId]: Math.max((prev[houseId] || 1) - 0.1, 0.5) }));
  };

  const resetZoom = (e: React.MouseEvent, houseId: string) => {
    e.stopPropagation();
    setSheetZoom(prev => ({ ...prev, [houseId]: 1 }));
  };

  const downloadOverview = async (e: React.MouseEvent, houseId: string, houseName: string) => {
    e.stopPropagation();
    
    const element = sheetRefs.current[houseId];
    if (!element) {
      alert('Please expand the overview first before downloading');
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
      link.download = `${houseName.replace(/\s+/g, '_')}_Overview_${sheetYear}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Failed to download overview:', error);
      alert('Failed to download overview. Please try again.');
    }
  };

  const handleCellClick = (e: React.MouseEvent, houseId: string, roomId: string, roomName: string, rentAmount: number, monthKey: string, isPaid: boolean, existingBalance?: number) => {
    e.stopPropagation();
    setPaymentPopup({
      houseId,
      roomId,
      monthKey,
      roomName,
      rentAmount,
      isPaid,
      existingBalance
    });
    
    // Pre-populate balance input if editing existing partial payment
    if (existingBalance && existingBalance > 0) {
      setBalanceInput(existingBalance.toString());
      setCalculatedFinal(calculateFinalAmount(rentAmount, existingBalance));
    } else {
      setBalanceInput('');
      setCalculatedFinal(0);
    }
    setValidationError('');
  };
  
  const handleBalanceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    setBalanceInput(input);
    
    if (!paymentPopup) return;
    
    const validation = validateBalanceInput(input, paymentPopup.rentAmount);
    
    if (validation.valid) {
      setValidationError('');
      const balanceValue = validation.value || 0;
      setCalculatedFinal(calculateFinalAmount(paymentPopup.rentAmount, balanceValue));
    } else {
      setValidationError(validation.error || '');
      setCalculatedFinal(0);
    }
  };

  const handlePaymentUpdate = (method: PaymentMethod) => {
    if (!paymentPopup) return;
    
    // Validate balance input
    const validation = validateBalanceInput(balanceInput, paymentPopup.rentAmount);
    if (!validation.valid) {
      setValidationError(validation.error || 'Invalid balance amount');
      return;
    }
    
    const balanceValue = validation.value || 0;
    const paidValue = balanceValue > 0 ? calculateFinalAmount(paymentPopup.rentAmount, balanceValue) : paymentPopup.rentAmount;
    
    onUpdatePayment(
      paymentPopup.houseId,
      paymentPopup.roomId,
      paymentPopup.monthKey,
      PaymentStatus.PAID,
      method,
      balanceValue > 0 ? balanceValue : undefined,
      balanceValue > 0 ? paidValue : undefined
    );
    
    // Reset state
    setPaymentPopup(null);
    setBalanceInput('');
    setCalculatedFinal(0);
    setValidationError('');
  };

  const handlePaymentClear = () => {
    if (!paymentPopup) return;
    
    onUpdatePayment(
      paymentPopup.houseId,
      paymentPopup.roomId,
      paymentPopup.monthKey,
      PaymentStatus.UNPAID
    );
    
    // Reset state
    setPaymentPopup(null);
    setBalanceInput('');
    setCalculatedFinal(0);
    setValidationError('');
  };

  const globalStats = useMemo(() => {
    let expectedRevenue = 0;
    let collectedRevenue = 0;
    let totalRooms = 0;
    let paidRooms = 0;

    houses.forEach(house => {
      house.rooms.forEach(room => {
        totalRooms++;
        expectedRevenue += room.rentAmount;
        const p = room.payments[currentMonthKey];
        if (p?.status === PaymentStatus.PAID) {
          collectedRevenue += room.rentAmount;
          paidRooms++;
        }
      });
    });

    return { 
      totalRooms, 
      paidRooms, 
      unpaidRooms: totalRooms - paidRooms,
      expectedRevenue, 
      collectedRevenue,
      pendingRevenue: expectedRevenue - collectedRevenue
    };
  }, [houses, currentMonthKey]);

  const monthLabelsShort = ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"];

  return (
    <div className="space-y-6">
      <header className="px-1">
        <h2 className="text-3xl font-black text-black">🏠 SmartRent</h2>
        <p className="text-sm text-slate-600 font-bold uppercase tracking-widest">Global Dashboard</p>
      </header>

      {/* Global Financial Analysis Card */}
      <div className="overflow-hidden rounded-3xl bg-white border border-slate-100 shadow-sm">
        <div className="h-2 w-full bg-indigo-600"></div>
        <div className="p-5 space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="text-xl font-black text-black">Total Revenue</h4>
              <div className="flex items-center gap-1 font-black text-black">
                 <IndianRupee size={16} className="text-slate-500" />
                 <span className="text-2xl">{globalStats.expectedRevenue}</span>
                 <span className="text-[10px] text-slate-500 uppercase ml-1">Current Target</span>
              </div>
            </div>
            <div className="rounded-xl p-2 bg-indigo-50 text-indigo-600">
               <PieChart size={24} />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-xl bg-green-50 p-4 border border-green-100">
               <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-white p-2 text-green-600 shadow-sm">
                    <CheckCircle size={18} />
                  </div>
                  <div>
                     <span className="block text-[10px] font-black uppercase text-green-600">Collected</span>
                     <span className="text-sm font-black text-black">₹ {globalStats.collectedRevenue}</span>
                  </div>
               </div>
               <span className="text-[10px] font-black bg-white px-2 py-1 rounded-lg text-green-600 shadow-sm">{globalStats.paidRooms} Paid</span>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-red-50 p-4 border border-red-100">
               <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-white p-2 text-red-600 shadow-sm">
                    <XCircle size={18} />
                  </div>
                  <div>
                     <span className="block text-[10px] font-black uppercase text-red-600">Pending</span>
                     <span className="text-sm font-black text-black">₹ {globalStats.pendingRevenue}</span>
                  </div>
               </div>
               <span className="text-[10px] font-black bg-white px-2 py-1 rounded-lg text-red-600 shadow-sm">{globalStats.unpaidRooms} Unpaid</span>
            </div>
          </div>
        </div>
      </div>

      {/* Properties List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-lg font-black text-black uppercase tracking-tight">Your Properties</h3>
          <span className="text-[10px] font-black text-slate-500 bg-slate-100 px-2 py-1 rounded-lg">{houses.length} Houses</span>
        </div>

        {houses.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-slate-200 py-12 px-4 text-center">
            <div className="bg-slate-50 p-4 rounded-full mb-3">
              <Home size={32} className="text-slate-300" />
            </div>
            <h4 className="font-bold text-black">No Properties Yet</h4>
            <p className="text-xs text-slate-500 mb-6">Tap the + button to add your first building.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {houses.map(house => {
              const paid = house.rooms.filter(r => r.payments[currentMonthKey]?.status === PaymentStatus.PAID).length;
              const unpaid = house.rooms.length - paid;
              const isExpanded = !!expandedSheets[house.id];
              
              return (
                <div
                  key={house.id}
                  onClick={() => onViewHouse(house.id)}
                  className="flex flex-col text-left group overflow-hidden rounded-3xl bg-white border border-slate-100 shadow-sm transition-all active:scale-[0.99] cursor-pointer"
                >
                  <div className="p-5 flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="text-lg font-black text-black">{house.name}</h4>
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditHouse(house.id);
                          }}
                          className="p-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteHouse(house.id);
                          }}
                          className="p-2 rounded-xl bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                        <button 
                          onClick={(e) => toggleSheet(e, house.id)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-colors ${isExpanded ? 'bg-black text-white' : 'bg-slate-50 text-slate-500'}`}
                        >
                          <TableIcon size={14} />
                          <span className="text-[10px] font-black uppercase">Overview</span>
                        </button>
                      </div>
                    </div>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-4">{house.rooms.length} Units Registered</p>
                    
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1.5 text-[10px] font-black text-green-600 border border-green-100">
                        <CheckCircle size={12} /> {paid} PAID
                      </span>
                      <span className="flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1.5 text-[10px] font-black text-red-600 border border-red-100">
                        <XCircle size={12} /> {unpaid} UNPAID
                      </span>
                    </div>

                    {/* Expandable Property Annual OVERVIEW Sheet (Handwritten Style) */}
                    {isExpanded && (
                      <div 
                        ref={(el) => sheetRefs.current[house.id] = el}
                        className="mt-5 p-0 bg-white rounded-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95 duration-200" 
                        onClick={e => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-between p-3 bg-slate-50 border-b border-slate-200">
                          <span className="text-[10px] font-black text-black uppercase tracking-widest flex items-center gap-2">
                             <History size={12}/> Property Payment Sheet {sheetYear}
                          </span>
                          <div className="flex items-center gap-2">
                             {/* Zoom Controls */}
                             <div className="flex items-center gap-1 bg-white rounded border border-slate-200">
                               <button 
                                 onClick={(e) => handleZoomOut(e, house.id)}
                                 className="p-1 text-slate-600 hover:text-black transition-colors"
                                 title="Zoom Out"
                               >
                                 <span className="text-xs font-bold">-</span>
                               </button>
                               <button 
                                 onClick={(e) => resetZoom(e, house.id)}
                                 className="px-2 py-1 text-[8px] font-black text-slate-600 hover:text-black transition-colors"
                                 title="Reset Zoom"
                               >
                                 {Math.round((sheetZoom[house.id] || 1) * 100)}%
                               </button>
                               <button 
                                 onClick={(e) => handleZoomIn(e, house.id)}
                                 className="p-1 text-slate-600 hover:text-black transition-colors"
                                 title="Zoom In"
                               >
                                 <span className="text-xs font-bold">+</span>
                               </button>
                             </div>
                             <button 
                               onClick={(e) => downloadOverview(e, house.id, house.name)}
                               className="p-1.5 bg-green-50 text-green-600 rounded border border-green-200 hover:bg-green-100 transition-colors"
                               title="Download Overview"
                             >
                               <Download size={14}/>
                             </button>
                             <div className="flex items-center gap-1">
                               <button onClick={() => setSheetYear(sheetYear - 1)} className="p-1 bg-white rounded border border-slate-200 text-black hover:bg-slate-50"><ChevronLeft size={12}/></button>
                               <span className="text-[10px] font-black text-black w-8 text-center">{sheetYear}</span>
                               <button onClick={() => setSheetYear(sheetYear + 1)} className="p-1 bg-white rounded border border-slate-200 text-black hover:bg-slate-50"><ChevronRight size={12}/></button>
                             </div>
                          </div>
                        </div>
                        
                        {/* Table Layout like an Excel Sheet */}
                        <div 
                          className="overflow-x-auto no-scrollbar transition-transform duration-200"
                          style={{ 
                            transform: `scale(${sheetZoom[house.id] || 1})`,
                            transformOrigin: 'top left'
                          }}
                        >
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="p-2 text-[9px] font-black text-slate-500 uppercase border-r border-slate-200 min-w-[70px]">Month</th>
                                {house.rooms.map(room => (
                                  <th key={room.id} className="p-2 text-[9px] font-black text-slate-500 uppercase min-w-[100px] border-r border-slate-200 text-center">
                                    {room.name}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {monthLabelsShort.map((monthNum, idx) => {
                                const mKey = `${sheetYear}-${monthNum}`;
                                const isThisMonth = mKey === currentMonthKey;
                                
                                return (
                                  <tr key={mKey} className={`border-b border-slate-100 hover:bg-slate-50 transition-colors ${isThisMonth ? 'bg-blue-50/30' : ''}`}>
                                    <td className="p-2 text-[10px] font-black text-black border-r border-slate-200">
                                      {monthNum}/{sheetYear}
                                    </td>
                                    {house.rooms.map(room => {
                                      const p = room.payments[mKey];
                                      const isPaid = p?.status === PaymentStatus.PAID;
                                      const hasBalance = p?.balanceAmount && p.balanceAmount > 0;
                                      
                                      return (
                                        <td 
                                          key={room.id} 
                                          onClick={(e) => handleCellClick(e, house.id, room.id, room.name, room.rentAmount, mKey, isPaid, p?.balanceAmount)}
                                          className="p-2 border-r border-slate-200 text-center relative cursor-pointer hover:bg-blue-50 transition-colors"
                                        >
                                          {isPaid ? (
                                            hasBalance ? (
                                              // Partial payment - show paid amount and balance in red
                                              <div className="flex flex-col items-center">
                                                <span className="text-[10px] font-black text-red-600">{p.paidAmount}</span>
                                                <span className="text-[7px] font-bold text-red-600">Bal: {p.balanceAmount}</span>
                                              </div>
                                            ) : (
                                              // Full payment - show total in green with method
                                              <div className="flex flex-col items-center">
                                                <span className="text-[10px] font-black text-green-700">{room.rentAmount}</span>
                                                <span className="text-[7px] font-bold text-slate-400 uppercase tracking-tighter">{p.method}</span>
                                              </div>
                                            )
                                          ) : (
                                            <span className="text-[10px] font-black text-red-300">---</span>
                                          )}
                                          {/* Tiny visual indicator for current month in the cell */}
                                          {isThisMonth && !isPaid && (
                                            <div className="absolute top-1 right-1 w-1 h-1 rounded-full bg-blue-500"></div>
                                          )}
                                        </td>
                                      );
                                    })}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                        <div className="p-2 bg-slate-50 text-center border-t border-slate-200">
                           <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Scroll horizontally to see all rooms</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 flex justify-between items-center group-hover:bg-slate-100 transition-colors">
                     <span className="text-blue-600 text-[10px] font-black uppercase tracking-widest">Open Property Details</span>
                     <Plus size={16} className="text-blue-600" />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Payment Popup Modal */}
      {paymentPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => {
          setPaymentPopup(null);
          setBalanceInput('');
          setCalculatedFinal(0);
          setValidationError('');
        }}>
          <div className="bg-white rounded-3xl p-6 shadow-2xl max-w-sm mx-4 animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl font-black text-black">{paymentPopup.roomName}</h3>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">
                  {paymentPopup.monthKey}
                </p>
              </div>
              <button 
                onClick={() => {
                  setPaymentPopup(null);
                  setBalanceInput('');
                  setCalculatedFinal(0);
                  setValidationError('');
                }}
                className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            {paymentPopup.isPaid ? (
              <div className="space-y-3">
                <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
                  <CheckCircle size={32} className="text-green-600 mx-auto mb-2" />
                  <p className="text-sm font-black text-green-700">Payment Recorded</p>
                </div>
                <button
                  onClick={handlePaymentClear}
                  className="w-full rounded-2xl border-2 border-slate-200 bg-white py-3 text-sm font-black text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  CLEAR PAYMENT
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Total Rent Display */}
                <div className="bg-slate-50 rounded-2xl p-3 text-center">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Total Rent</p>
                  <p className="text-2xl font-black text-black">₹{paymentPopup.rentAmount}</p>
                </div>

                {/* Balance Input Section */}
                <div className="space-y-2">
                  <label className="block text-sm font-bold text-slate-700">
                    Balance Amount (Optional)
                  </label>
                  <input
                    type="number"
                    value={balanceInput}
                    onChange={handleBalanceChange}
                    placeholder="Enter balance if partial payment"
                    className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:outline-none text-sm font-bold"
                  />
                  {validationError && (
                    <p className="text-xs font-bold text-red-600">{validationError}</p>
                  )}
                  
                  {/* Real-time Calculation Display */}
                  {balanceInput && !validationError && parseFloat(balanceInput) > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600 font-bold">Total Rent:</span>
                        <span className="text-black font-black">₹{paymentPopup.rentAmount}</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600 font-bold">Balance:</span>
                        <span className="text-red-600 font-black">₹{balanceInput}</span>
                      </div>
                      <div className="flex justify-between text-sm pt-2 border-t border-blue-300">
                        <span className="text-blue-700 font-black">Amount Paid:</span>
                        <span className="text-blue-700 font-black">₹{calculatedFinal}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Payment Method Buttons */}
                <div className="space-y-3">
                  <p className="text-sm font-bold text-slate-600 text-center">Select Payment Method</p>
                  <button
                    onClick={() => handlePaymentUpdate(PaymentMethod.CASH)}
                    disabled={!!validationError}
                    className="w-full flex items-center justify-center gap-3 rounded-2xl bg-green-600 py-4 text-sm font-black text-white hover:bg-green-700 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Banknote size={20} />
                    CASH PAYMENT
                  </button>
                  <button
                    onClick={() => handlePaymentUpdate(PaymentMethod.ONLINE)}
                    disabled={!!validationError}
                    className="w-full flex items-center justify-center gap-3 rounded-2xl bg-blue-600 py-4 text-sm font-black text-white hover:bg-blue-700 transition-colors shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CreditCard size={20} />
                    ONLINE PAYMENT
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardView;
