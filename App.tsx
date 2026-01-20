
import React, { useState, useEffect } from 'react';
import { 
  Home, 
  Plus, 
  LayoutDashboard,
  Settings,
  LogOut,
  User
} from 'lucide-react';
import { House, Room, PaymentStatus, PaymentRecord } from './types';
import DashboardView from './components/DashboardView';
import HouseView from './components/HouseView';
import AddHouseModal from './components/AddHouseModal';
import EditHouseModal from './components/EditHouseModal';
import EditRoomModal from './components/EditRoomModal';
import LoginScreen from './components/LoginScreen';
import { apiClient } from './services/api';

type View = {
  type: 'dashboard' | 'house';
  houseId?: string;
};

interface User {
  id: string;
  name: string;
}

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [houses, setHouses] = useState<House[]>([]);
  const [currentView, setCurrentView] = useState<View>({ type: 'dashboard' });
  const [isAddHouseModalOpen, setIsAddHouseModalOpen] = useState(false);
  const [editingHouse, setEditingHouse] = useState<House | null>(null);
  const [editingRoom, setEditingRoom] = useState<{ houseId: string; room: Room } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showMigrationPrompt, setShowMigrationPrompt] = useState(false);
  const [migrationData, setMigrationData] = useState<House[] | null>(null);
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);

  useEffect(() => {
    checkAuthAndLoadData();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (showSettingsDropdown) {
        const target = event.target as Element;
        if (!target.closest('.settings-dropdown')) {
          setShowSettingsDropdown(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSettingsDropdown]);

  const checkAuthAndLoadData = async () => {
    try {
      setLoading(true);
      
      // Check if user is already logged in
      const savedUserId = localStorage.getItem('smartrent_user_id');
      const savedUserName = localStorage.getItem('smartrent_user_name');
      
      if (savedUserId && savedUserName) {
        setUser({ id: savedUserId, name: savedUserName });
        await checkForMigration();
      } else {
        setLoading(false);
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      setLoading(false);
    }
  };

  const handleLogin = async (userId: string, userName: string, isNewUser: boolean) => {
    setUser({ id: userId, name: userName });
    
    if (isNewUser) {
      // For new users, just load empty state
      setHouses([]);
      setLoading(false);
    } else {
      // For existing users, check for migration and load data
      await checkForMigration();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('smartrent_user_id');
    localStorage.removeItem('smartrent_user_name');
    setUser(null);
    setHouses([]);
    setCurrentView({ type: 'dashboard' });
  };

  const checkForMigration = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to load from API
      const apiHouses = await apiClient.getHouses();
      
      // Check if we have localStorage data
      const localData = localStorage.getItem('smartrent_data');
      
      if (localData && apiHouses.length === 0) {
        // We have localStorage data but MongoDB is empty - offer migration
        try {
          const parsedData = JSON.parse(localData);
          if (Array.isArray(parsedData) && parsedData.length > 0) {
            setMigrationData(parsedData);
            setShowMigrationPrompt(true);
          }
        } catch (e) {
          console.error('Failed to parse localStorage data', e);
        }
      }
      
      setHouses(apiHouses);
    } catch (err) {
      console.error('Failed to load houses:', err);
      setError(err instanceof Error ? err.message : 'Failed to load houses');
      
      // Fallback to localStorage if API fails
      const saved = localStorage.getItem('smartrent_data');
      if (saved) {
        try {
          setHouses(JSON.parse(saved));
        } catch (e) {
          console.error("Failed to parse saved data", e);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleMigration = async () => {
    if (!migrationData) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const result = await apiClient.migrateData(migrationData);
      
      if (result.success) {
        // Clear localStorage after successful migration
        localStorage.removeItem('smartrent_data');
        setShowMigrationPrompt(false);
        setMigrationData(null);
        
        // Reload houses from API
        await loadHouses();
        
        alert(`Successfully migrated ${result.count} houses to the database!`);
      } else {
        throw new Error('Migration failed');
      }
    } catch (err) {
      console.error('Migration failed:', err);
      setError(err instanceof Error ? err.message : 'Migration failed');
      alert('Migration failed: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const skipMigration = () => {
    setShowMigrationPrompt(false);
    setMigrationData(null);
    // Mark migration as skipped to prevent showing again
    localStorage.setItem('smartrent_migration_skipped', 'true');
  };

  const loadHouses = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiClient.getHouses();
      setHouses(data);
    } catch (err) {
      console.error('Failed to load houses:', err);
      setError(err instanceof Error ? err.message : 'Failed to load houses');
      
      // Fallback to localStorage if API fails
      const saved = localStorage.getItem('smartrent_data');
      if (saved) {
        try {
          setHouses(JSON.parse(saved));
        } catch (e) {
          console.error("Failed to parse saved data", e);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const addHouse = async (name: string, totalRooms: number) => {
    try {
      setError(null);
      const newHouse = await apiClient.createHouse({
        name,
        totalRoomsAllowed: totalRooms
      });
      setHouses(prev => [...prev, newHouse]);
      setIsAddHouseModalOpen(false);
    } catch (err) {
      console.error('Failed to add house:', err);
      setError(err instanceof Error ? err.message : 'Failed to add house');
      alert('Failed to add house: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const updateHouse = async (id: string, name: string, totalRooms: number) => {
    try {
      setError(null);
      const updatedHouse = await apiClient.updateHouse(id, {
        name,
        totalRoomsAllowed: totalRooms
      });
      setHouses(prev => prev.map(house => 
        house.id === id ? updatedHouse : house
      ));
      setEditingHouse(null);
    } catch (err) {
      console.error('Failed to update house:', err);
      setError(err instanceof Error ? err.message : 'Failed to update house');
      alert('Failed to update house: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const addRoom = async (houseId: string, roomData: Omit<Room, 'id' | 'payments'>) => {
    try {
      setError(null);
      const updatedHouse = await apiClient.addRoom(houseId, roomData);
      setHouses(prev => prev.map(house => 
        house.id === houseId ? updatedHouse : house
      ));
    } catch (err) {
      console.error('Failed to add room:', err);
      setError(err instanceof Error ? err.message : 'Failed to add room');
      alert('Failed to add room: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const updateRoom = async (houseId: string, roomId: string, roomData: Omit<Room, 'id' | 'payments'>) => {
    try {
      setError(null);
      const updatedHouse = await apiClient.updateRoom(houseId, roomId, roomData);
      setHouses(prev => prev.map(house => 
        house.id === houseId ? updatedHouse : house
      ));
      setEditingRoom(null);
    } catch (err) {
      console.error('Failed to update room:', err);
      setError(err instanceof Error ? err.message : 'Failed to update room');
      alert('Failed to update room: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const updatePaymentStatus = async (houseId: string, roomId: string, monthKey: string, record: PaymentRecord) => {
    try {
      setError(null);
      const updatedHouse = await apiClient.updatePayment(houseId, roomId, {
        monthKey,
        ...record
      });
      setHouses(prev => prev.map(house => 
        house.id === houseId ? updatedHouse : house
      ));
    } catch (err) {
      console.error('Failed to update payment:', err);
      setError(err instanceof Error ? err.message : 'Failed to update payment');
      alert('Failed to update payment: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const updateRoomNote = async (houseId: string, roomId: string, note: string) => {
    try {
      setError(null);
      const updatedHouse = await apiClient.updateRoomNotes(houseId, roomId, note);
      setHouses(prev => prev.map(house => 
        house.id === houseId ? updatedHouse : house
      ));
    } catch (err) {
      console.error('Failed to update note:', err);
      setError(err instanceof Error ? err.message : 'Failed to update note');
      alert('Failed to update note: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const deleteHouse = async (houseId: string) => {
    if (!confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
      return;
    }
    
    try {
      setError(null);
      await apiClient.deleteHouse(houseId);
      setHouses(prev => prev.filter(house => house.id !== houseId));
      
      // If we're viewing the deleted house, go back to dashboard
      if (currentView.type === 'house' && currentView.houseId === houseId) {
        setCurrentView({ type: 'dashboard' });
      }
    } catch (err) {
      console.error('Failed to delete house:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete house');
      alert('Failed to delete house: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const deleteRoom = async (houseId: string, roomId: string) => {
    if (!confirm('Are you sure you want to delete this room? This action cannot be undone.')) {
      return;
    }
    
    try {
      setError(null);
      await apiClient.deleteRoom(houseId, roomId);
      
      // Reload the house to get updated data
      const updatedHouses = await apiClient.getHouses();
      setHouses(updatedHouses);
    } catch (err) {
      console.error('Failed to delete room:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete room');
      alert('Failed to delete room: ' + (err instanceof Error ? err.message : 'Unknown error'));
    }
  };

  const handleEditHouse = (houseId: string) => {
    const house = houses.find(h => h.id === houseId);
    if (house) {
      setEditingHouse(house);
    }
  };

  const handleEditRoom = (houseId: string, roomId: string) => {
    const house = houses.find(h => h.id === houseId);
    const room = house?.rooms.find(r => r.id === roomId);
    if (house && room) {
      setEditingRoom({ houseId, room });
    }
  };

  return (
    <>
      {!user ? (
        <LoginScreen onLogin={handleLogin} />
      ) : (
        <div className="min-h-screen pb-24 md:pb-0 md:pl-64">
          {/* Error Banner */}
          {error && (
            <div className="fixed top-0 left-0 right-0 bg-red-500 text-white px-4 py-2 text-center z-50">
              {error}
              <button 
                onClick={() => setError(null)} 
                className="ml-4 underline"
              >
                Dismiss
              </button>
            </div>
          )}

      {/* Migration Prompt */}
      {showMigrationPrompt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Migrate Your Data</h2>
            <p className="text-slate-600 mb-6">
              We found {migrationData?.length} house(s) in your local storage. 
              Would you like to migrate this data to the database for better reliability and multi-device access?
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleMigration}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700"
              >
                Migrate Data
              </button>
              <button
                onClick={skipMigration}
                className="flex-1 bg-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium hover:bg-slate-300"
              >
                Skip
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Loading...</p>
          </div>
        </div>
      )}
      {/* Sidebar - Desktop */}
      <aside className="fixed left-0 top-0 hidden h-full w-64 border-r border-slate-200 bg-white p-6 md:block">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-blue-600 p-2 rounded-xl text-white">
            <Home size={24} />
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">SmartRent</h1>
          </div>
        </div>
        
        <nav className="space-y-2">
          <button 
            onClick={() => setCurrentView({ type: 'dashboard' })}
            className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${currentView.type === 'dashboard' ? 'bg-blue-50 text-blue-600' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            <LayoutDashboard size={20} />
            Dashboard
          </button>
          
          <div className="relative settings-dropdown">
            <button 
              onClick={() => setShowSettingsDropdown(!showSettingsDropdown)}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors text-slate-600 hover:bg-slate-50"
            >
              <Settings size={20} />
              Settings
            </button>
            
            {showSettingsDropdown && (
              <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
                <div className="p-3 border-b border-slate-100 bg-slate-50">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <User size={16} className="text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500">Logged in</p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowSettingsDropdown(false);
                    handleLogout();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            )}
          </div>
        </nav>

        <div className="absolute bottom-10 left-6 right-6">
          <button 
            onClick={() => setIsAddHouseModalOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition-transform active:scale-95"
          >
            <Plus size={20} />
            Add House
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="mx-auto max-w-6xl p-4 md:p-10">
        {currentView.type === 'dashboard' ? (
          <DashboardView 
            houses={houses} 
            onViewHouse={(id) => setCurrentView({ type: 'house', houseId: id })} 
            onAddHouse={() => setIsAddHouseModalOpen(true)}
            onDeleteHouse={deleteHouse}
            onEditHouse={handleEditHouse}
            onUpdatePayment={(houseId, roomId, monthKey, status, method, balanceAmount, paidAmount) => {
              updatePaymentStatus(houseId, roomId, monthKey, {
                status,
                method,
                paymentDate: new Date().toISOString(),
                balanceAmount,
                paidAmount
              });
            }}
          />
        ) : (
          <HouseView 
            house={houses.find(h => h.id === currentView.houseId)!} 
            onBack={() => setCurrentView({ type: 'dashboard' })}
            onAddRoom={addRoom}
            onUpdatePayment={updatePaymentStatus}
            onUpdateNote={updateRoomNote}
            onDeleteHouse={deleteHouse}
            onDeleteRoom={deleteRoom}
            onEditRoom={handleEditRoom}
          />
        )}
      </main>

      {/* Bottom Nav - Mobile Only */}
      <nav className="fixed bottom-0 left-0 flex w-full items-center justify-around border-t border-slate-200 bg-white px-4 py-3 pb-8 md:hidden">
        <button 
          onClick={() => setCurrentView({ type: 'dashboard' })}
          className={`flex flex-col items-center gap-1 ${currentView.type === 'dashboard' ? 'text-blue-600' : 'text-slate-400'}`}
        >
          <Home size={24} />
          <span className="text-[10px] font-bold uppercase">Home</span>
        </button>
        <button 
          onClick={() => setIsAddHouseModalOpen(true)}
          className="relative -top-6 flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-xl"
        >
          <Plus size={28} />
        </button>
        <div className="relative settings-dropdown">
          <button 
            onClick={() => setShowSettingsDropdown(!showSettingsDropdown)}
            className="flex flex-col items-center gap-1 text-slate-400"
          >
            <Settings size={24} />
            <span className="text-[10px] font-bold uppercase">Settings</span>
          </button>
          
          {showSettingsDropdown && (
            <div className="absolute bottom-16 right-0 w-48 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden">
              <div className="p-3 border-b border-slate-100 bg-slate-50">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User size={16} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-500">Logged in</p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowSettingsDropdown(false);
                  handleLogout();
                }}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </nav>

      {isAddHouseModalOpen && (
        <AddHouseModal 
          onClose={() => setIsAddHouseModalOpen(false)} 
          onSubmit={addHouse} 
        />
      )}

      {editingHouse && (
        <EditHouseModal 
          house={editingHouse}
          onClose={() => setEditingHouse(null)} 
          onSubmit={updateHouse} 
        />
      )}

      {editingRoom && (
        <EditRoomModal 
          room={editingRoom.room}
          onClose={() => setEditingRoom(null)} 
          onSubmit={(roomId, data) => updateRoom(editingRoom.houseId, roomId, data)} 
        />
      )}
        </div>
      )}
    </>
  );
};

export default App;
