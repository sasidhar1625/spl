import React, { useState } from 'react';
import { useAuction } from '../context/AuctionContext';
import { Check, X, Play, Trash2, Users, UserCheck, UserX, Clock, Edit2, Save, RefreshCw, Search } from 'lucide-react';
import { Player } from '../types';

const AdminDashboard = () => {
  const { 
    teams, 
    players, 
    approveTeam, 
    rejectTeam, 
    startAuction, 
    placePlayerOnAuction, 
    updatePlayer,
    resetData,
    resetAuctionOnly,
    clearTeamsAndBids,
    resetTeam,
    resetUnsoldPlayers,
    releasePlayer,
    updateTeam
  } = useAuction();

  const [editingPlayerId, setEditingPlayerId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ basePrice: 0, points: 0, name: '', image: '' });
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [teamEditForm, setTeamEditForm] = useState({ name: '', department: '', image: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdminActionsUnlocked, setIsAdminActionsUnlocked] = useState(false);

  const pendingTeams = teams.filter(t => t.status === 'pending');
  const approvedTeams = teams.filter(t => t.status === 'approved');
  
  const totalPlayers = players.length;
  const soldPlayers = players.filter(p => p.soldTo).length;
  const unsoldPlayers = players.filter(p => p.isUnsold).length;
  const remainingPlayers = players.filter(p => !p.soldTo && !p.isUnsold);
  const soldPlayersList = players.filter(p => p.soldTo);
  const unsoldPlayersList = players.filter(p => p.isUnsold);

  const filteredPlayers = remainingPlayers.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const startEditing = (player: Player) => {
    setEditingPlayerId(player.id);
    setEditForm({
        basePrice: player.basePrice,
        points: player.points,
        name: player.name,
        image: player.image || ''
    });
  };

  const saveEdit = () => {
    if (editingPlayerId) {
        updatePlayer(editingPlayerId, {
            basePrice: Number(editForm.basePrice),
            points: Number(editForm.points),
            name: editForm.name,
            image: editForm.image
        });
        setEditingPlayerId(null);
    }
  };

  const startEditingTeam = (team: any) => {
    setEditingTeamId(team.id);
    setTeamEditForm({
      name: team.name,
      department: team.department,
      image: team.image || ''
    });
  };

  const saveTeamEdit = () => {
    if (editingTeamId) {
      updateTeam(editingTeamId, {
        name: teamEditForm.name,
        department: teamEditForm.department,
        image: teamEditForm.image
      });
      setEditingTeamId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 relative">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
        <button 
          onClick={() => setIsAdminActionsUnlocked(!isAdminActionsUnlocked)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-all ${
            isAdminActionsUnlocked 
            ? 'bg-red-600 text-white shadow-lg shadow-red-600/20' 
            : 'bg-slate-800 text-gray-400 border border-slate-700 hover:text-white'
          }`}
        >
          {isAdminActionsUnlocked ? <X size={18} /> : <RefreshCw size={18} />}
          {isAdminActionsUnlocked ? 'Lock Admin Actions' : 'Unlock Admin Actions'}
        </button>
      </div>

      {isAdminActionsUnlocked && (
        <div className="bg-red-900/10 border border-red-900/30 p-4 rounded-xl flex flex-wrap gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="w-full mb-2 text-xs font-bold text-red-400 uppercase tracking-widest">Destructive Actions Permitted</div>
          <button 
            onClick={resetAuctionOnly}
            className="flex items-center gap-2 bg-yellow-600/20 text-yellow-400 px-4 py-2 rounded border border-yellow-600/50 hover:bg-yellow-600/40 transition-all text-sm font-bold"
          >
            <RefreshCw size={16}/> Reset Bidding
          </button>
          <button 
            onClick={resetUnsoldPlayers}
            className="flex items-center gap-2 bg-blue-600/20 text-blue-400 px-4 py-2 rounded border border-blue-600/50 hover:bg-blue-600/40 transition-all text-sm font-bold"
          >
            <RefreshCw size={16}/> Reset Unsold
          </button>
          <button 
            onClick={clearTeamsAndBids}
            className="flex items-center gap-2 bg-orange-600/20 text-orange-400 px-4 py-2 rounded border border-orange-600/50 hover:bg-orange-600/40 transition-all text-sm font-bold"
          >
            <Users size={16}/> Clear Teams
          </button>
          <button 
            onClick={resetData}
            className="flex items-center gap-2 bg-red-600/20 text-red-400 px-4 py-2 rounded border border-red-600/50 hover:bg-red-600/40 transition-all text-sm font-bold"
          >
            <Trash2 size={16}/> Wipe Database
          </button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center gap-4 shadow-lg">
            <div className="p-3 bg-blue-500/20 text-blue-400 rounded-lg"><Users size={24} /></div>
            <div>
                <p className="text-sm text-gray-400 font-medium">Total Players</p>
                <p className="text-2xl font-bold text-white">{totalPlayers}</p>
            </div>
        </div>
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center gap-4 shadow-lg">
            <div className="p-3 bg-green-500/20 text-green-400 rounded-lg"><UserCheck size={24} /></div>
            <div>
                <p className="text-sm text-gray-400 font-medium">Sold</p>
                <p className="text-2xl font-bold text-white">{soldPlayers}</p>
            </div>
        </div>
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center gap-4 shadow-lg">
            <div className="p-3 bg-red-500/20 text-red-400 rounded-lg"><UserX size={24} /></div>
            <div>
                <p className="text-sm text-gray-400 font-medium">Unsold</p>
                <p className="text-2xl font-bold text-white">{unsoldPlayers}</p>
            </div>
        </div>
        <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 flex items-center gap-4 shadow-lg">
            <div className="p-3 bg-yellow-500/20 text-yellow-400 rounded-lg"><Clock size={24} /></div>
            <div>
                <p className="text-sm text-gray-400 font-medium">Waiting</p>
                <p className="text-2xl font-bold text-white">{remainingPlayers.length}</p>
            </div>
        </div>
      </div>

      {/* Team Approvals */}
      <div className="glass-panel rounded-xl p-6">
        <h2 className="text-xl font-bold text-ipl-gold mb-4">Pending Approvals ({pendingTeams.length})</h2>
        {pendingTeams.length === 0 ? (
          <p className="text-gray-400">No pending registrations.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {pendingTeams.map(team => (
              <div key={team.id} className="bg-slate-800 p-4 rounded-lg flex justify-between items-center border border-slate-700">
                <div>
                  <h3 className="font-bold">{team.name}</h3>
                  <p className="text-xs text-gray-400">{team.members.length} Members • {team.department}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => approveTeam(team.id)} className="p-2 bg-green-600 rounded hover:bg-green-500"><Check size={16}/></button>
                  <button onClick={() => rejectTeam(team.id)} className="p-2 bg-red-600 rounded hover:bg-red-500"><X size={16}/></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Auction Control */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel rounded-xl p-6">
           <h2 className="text-xl font-bold text-ipl-gold mb-4">Registered Teams ({approvedTeams.length})</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
              {approvedTeams.map(team => (
                <div key={team.id} className="flex justify-between items-center bg-slate-800 p-3 rounded border border-slate-700 group">
                  <div className="flex flex-col">
                    <span className="font-bold">{team.name}</span>
                    <span className="text-[10px] text-gray-500 uppercase">{team.roster.length} players bought</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-green-400 font-mono">₹{team.budget}L</span>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => startEditingTeam(team)}
                        className="p-1.5 text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 rounded"
                        title="Edit Team Details"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => resetTeam(team.id)}
                        className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded"
                        title={`Reset ${team.name} budget and roster`}
                      >
                        <RefreshCw size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {approvedTeams.length === 0 && <p className="text-gray-400">No teams approved yet.</p>}
            </div>
        </div>

        <div className="glass-panel rounded-xl p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
            <h2 className="text-xl font-bold text-ipl-gold">Player Queue ({filteredPlayers.length})</h2>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text"
                placeholder="Search players..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:ring-2 focus:ring-ipl-gold outline-none transition-all"
              />
            </div>
            <button 
              onClick={startAuction}
              className="text-xs bg-blue-600 px-3 py-1 rounded hover:bg-blue-500 uppercase font-bold"
            >
              Reset Session
            </button>
          </div>
          
          <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
             {filteredPlayers.map(player => (
               <div key={player.id} className="flex justify-between items-center bg-slate-800 p-3 rounded border border-slate-700 hover:bg-slate-750 transition-colors">
                 <div className="flex items-center gap-3 overflow-hidden">
                   <img src={player.image} className="w-8 h-8 rounded-full object-cover flex-shrink-0" />
                   <div className="min-w-0">
                     <p className="font-bold text-sm truncate">{player.name}</p>
                     <p className="text-xs text-gray-400 truncate">{player.category} • ₹{player.basePrice}L</p>
                   </div>
                 </div>
                 <div className="flex items-center gap-2">
                    <button 
                        onClick={() => startEditing(player)}
                        className="p-2 text-gray-400 hover:text-white hover:bg-slate-700 rounded transition-colors"
                        title="Edit Player Details"
                    >
                        <Edit2 size={16}/>
                    </button>
                    <button 
                        onClick={() => placePlayerOnAuction(player.id)}
                        className="p-2 bg-ipl-gold text-slate-900 rounded-full hover:bg-yellow-400 shadow-lg shadow-yellow-500/20"
                        title="Put on Auction"
                    >
                        <Play size={16}/>
                    </button>
                 </div>
               </div>
             ))}
             {filteredPlayers.length === 0 && (
               <div className="text-center py-8">
                 <p className="text-gray-400 mb-2">
                   {searchQuery ? `No players matching "${searchQuery}"` : "No players left to auction."}
                 </p>
                 {!searchQuery && <button onClick={resetAuctionOnly} className="text-xs text-ipl-gold underline">Restart Auction Round?</button>}
               </div>
             )}
          </div>
        </div>
      </div>

      {/* Sold & Unsold Management */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-panel rounded-xl p-6">
          <h2 className="text-xl font-bold text-green-400 mb-4 flex items-center gap-2">
            <UserCheck size={20} /> Sold Players ({soldPlayersList.length})
          </h2>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {soldPlayersList.map(player => {
              const team = teams.find(t => t.id === player.soldTo);
              return (
                <div key={player.id} className="flex justify-between items-center bg-slate-800 p-3 rounded border border-slate-700 group">
                  <div className="flex items-center gap-3">
                    <img src={player.image} className="w-8 h-8 rounded-full object-cover" />
                    <div>
                      <p className="font-bold text-sm">{player.name}</p>
                      <p className="text-[10px] text-gray-400">Sold to <span className="text-ipl-gold">{team?.name || 'Unknown'}</span> for ₹{player.soldPrice}L</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => releasePlayer(player.id)}
                    className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-400/10 rounded transition-all opacity-0 group-hover:opacity-100"
                    title="Release player back to auction"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              );
            })}
            {soldPlayersList.length === 0 && <p className="text-gray-400">No players sold yet.</p>}
          </div>
        </div>

        <div className="glass-panel rounded-xl p-6">
          <h2 className="text-xl font-bold text-red-400 mb-4 flex items-center gap-2">
            <UserX size={20} /> Unsold Players ({unsoldPlayersList.length})
          </h2>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
            {unsoldPlayersList.map(player => (
              <div key={player.id} className="flex justify-between items-center bg-slate-800 p-3 rounded border border-slate-700 group">
                <div className="flex items-center gap-3">
                  <img src={player.image} className="w-8 h-8 rounded-full object-cover opacity-50" />
                  <div>
                    <p className="font-bold text-sm text-gray-400">{player.name}</p>
                    <p className="text-[10px] text-gray-500">Base Price: ₹{player.basePrice}L</p>
                  </div>
                </div>
                <button 
                  onClick={() => releasePlayer(player.id)}
                  className="p-1.5 text-gray-500 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-all opacity-0 group-hover:opacity-100"
                  title="Bring back to auction"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            ))}
            {unsoldPlayersList.length === 0 && <p className="text-gray-400">No unsold players.</p>}
          </div>
        </div>
      </div>

      {/* System Management Section */}
      <div className="glass-panel rounded-xl p-6">
        <h2 className="text-xl font-bold text-ipl-gold mb-6 flex items-center gap-2">
          <RefreshCw size={20} /> System Management & Reset Options
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-white mb-1">Reset All Teams</h3>
              <p className="text-xs text-gray-400 mb-4">Clears all bidding results and resets all team budgets to 100Cr. Keeps team registrations.</p>
            </div>
            <button 
              onClick={resetAuctionOnly}
              className="w-full py-2 bg-yellow-600/20 text-yellow-400 rounded border border-yellow-600/50 hover:bg-yellow-600/40 transition-all text-sm font-bold"
            >
              Reset Bidding
            </button>
          </div>

          <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-white mb-1">Reset Unsold Players</h3>
              <p className="text-xs text-gray-400 mb-4">Brings all players marked as "Unsold" back into the available pool for a second round.</p>
            </div>
            <button 
              onClick={resetUnsoldPlayers}
              className="w-full py-2 bg-blue-600/20 text-blue-400 rounded border border-blue-600/50 hover:bg-blue-600/40 transition-all text-sm font-bold"
            >
              Reset Unsold
            </button>
          </div>

          <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-white mb-1">Clear Teams & Bids</h3>
              <p className="text-xs text-gray-400 mb-4">Deletes all registered teams and clears all auction data. Keeps only the player list.</p>
            </div>
            <button 
              onClick={clearTeamsAndBids}
              className="w-full py-2 bg-orange-600/20 text-orange-400 rounded border border-orange-600/50 hover:bg-orange-600/40 transition-all text-sm font-bold"
            >
              Clear Teams
            </button>
          </div>

          <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-white mb-1">Wipe Database</h3>
              <p className="text-xs text-gray-400 mb-4">Full system reset. Deletes all teams, players, and custom edits. Restores defaults.</p>
            </div>
            <button 
              onClick={resetData}
              className="w-full py-2 bg-red-600/20 text-red-400 rounded border border-red-600/50 hover:bg-red-600/40 transition-all text-sm font-bold"
            >
              Factory Reset
            </button>
          </div>
        </div>
      </div>

      {/* Edit Team Modal */}
      {editingTeamId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-slate-600 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-white">Edit Team Details</h3>
              <button onClick={() => setEditingTeamId(null)} className="text-gray-400 hover:text-white">
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Team Name</label>
                <input 
                  type="text"
                  value={teamEditForm.name}
                  onChange={(e) => setTeamEditForm({...teamEditForm, name: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white focus:ring-2 focus:ring-ipl-gold outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Department</label>
                <input 
                  type="text"
                  value={teamEditForm.department}
                  onChange={(e) => setTeamEditForm({...teamEditForm, department: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white focus:ring-2 focus:ring-ipl-gold outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Logo URL</label>
                <input 
                  type="url"
                  value={teamEditForm.image}
                  onChange={(e) => setTeamEditForm({...teamEditForm, image: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white focus:ring-2 focus:ring-ipl-gold outline-none"
                  placeholder="https://example.com/logo.png"
                />
              </div>
              
              <button 
                onClick={saveTeamEdit}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 mt-4"
              >
                <Save size={18} /> Save Team Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Player Modal */}
      {editingPlayerId && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-800 rounded-2xl p-6 w-full max-w-md border border-slate-600 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-white">Edit Player</h3>
                    <button onClick={() => setEditingPlayerId(null)} className="text-gray-400 hover:text-white">
                        <X size={24} />
                    </button>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Player Name</label>
                        <input 
                            type="text"
                            value={editForm.name}
                            onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white focus:ring-2 focus:ring-ipl-gold outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Image URL</label>
                        <input 
                            type="url"
                            value={editForm.image}
                            onChange={(e) => setEditForm({...editForm, image: e.target.value})}
                            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white focus:ring-2 focus:ring-ipl-gold outline-none"
                            placeholder="https://example.com/player.png"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Base Price (Lakhs)</label>
                        <input 
                            type="number"
                            value={editForm.basePrice}
                            onChange={(e) => setEditForm({...editForm, basePrice: Number(e.target.value)})}
                            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white focus:ring-2 focus:ring-ipl-gold outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Points</label>
                        <input 
                            type="number"
                            value={editForm.points}
                            onChange={(e) => setEditForm({...editForm, points: Number(e.target.value)})}
                            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-white focus:ring-2 focus:ring-ipl-gold outline-none"
                        />
                    </div>
                    
                    <button 
                        onClick={saveEdit}
                        className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 mt-4"
                    >
                        <Save size={18} /> Save Changes
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;