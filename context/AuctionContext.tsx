import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Player, Team, Bid, AuctionStatus } from '../types';
import { INITIAL_BUDGET, MOCK_PLAYERS, BID_INCREMENT } from '../constants';

interface AuctionContextType {
  players: Player[];
  teams: Team[];
  status: AuctionStatus;
  currentPlayer: Player | null;
  currentBid: Bid | null;
  timer: number;
  activeTeamId: string | null;
  registerTeam: (team: Omit<Team, 'id' | 'status' | 'budget' | 'spent' | 'roster'>) => void;
  approveTeam: (id: string) => void;
  rejectTeam: (id: string) => void;
  setActiveTeamId: (id: string | null) => void;
  startAuction: () => void;
  placePlayerOnAuction: (playerId: string) => void;
  placeBid: (teamId: string) => void;
  soldPlayer: () => void;
  unsoldPlayer: () => void;
  updatePlayer: (id: string, updates: Partial<Player>) => void;
  resetData: () => void;
  resetAuctionOnly: () => void;
  cancelAuction: () => void;
  clearTeamsAndBids: () => void;
  resetTeam: (teamId: string) => void;
  resetUnsoldPlayers: () => void;
  releasePlayer: (playerId: string) => void;
  updateTeam: (id: string, updates: Partial<Team>) => void;
}

const AuctionContext = createContext<AuctionContextType | undefined>(undefined);

export const AuctionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [players, setPlayers] = useState<Player[]>(() => {
    const saved = localStorage.getItem('spl_players');
    return saved ? JSON.parse(saved) : MOCK_PLAYERS;
  });

  const [teams, setTeams] = useState<Team[]>(() => {
    const saved = localStorage.getItem('spl_teams');
    return saved ? JSON.parse(saved) : [];
  });

  const [status, setStatus] = useState<AuctionStatus>('WAITING');
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [currentBid, setCurrentBid] = useState<Bid | null>(null);
  const [timer, setTimer] = useState(15);
  const [activeTeamId, setActiveTeamId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('spl_players', JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem('spl_teams', JSON.stringify(teams));
  }, [teams]);

  useEffect(() => {
    let interval: any;
    if (status === 'LIVE' && currentPlayer && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [status, currentPlayer, timer]);

  const registerTeam = (data: Omit<Team, 'id' | 'status' | 'budget' | 'spent' | 'roster'>) => {
    const newTeam: Team = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      status: 'pending',
      budget: INITIAL_BUDGET,
      spent: 0,
      roster: []
    };
    setTeams([...teams, newTeam]);
  };

  const approveTeam = (id: string) => {
    setTeams(teams.map(t => t.id === id ? { ...t, status: 'approved' } : t));
  };

  const rejectTeam = (id: string) => {
    setTeams(teams.filter(t => t.id !== id));
  };

  const startAuction = () => {
    setStatus('WAITING');
  };

  const placePlayerOnAuction = (playerId: string) => {
    const player = players.find(p => p.id === playerId);
    if (!player) return;
    setCurrentPlayer(player);
    setCurrentBid(null);
    setTimer(15);
    setStatus('LIVE');
  };

  const placeBid = (teamId: string) => {
    if (status !== 'LIVE' || !currentPlayer) return;

    const team = teams.find(t => t.id === teamId);
    if (!team) return;

    const newAmount = currentBid ? currentBid.amount + BID_INCREMENT : currentPlayer.basePrice;
    
    if (team.budget < newAmount) {
      alert("Insufficient budget!");
      return;
    }

    setCurrentBid({
      teamId,
      amount: newAmount,
      timestamp: Date.now()
    });
    setTimer(15);
  };

  const soldPlayer = () => {
    if (!currentPlayer || !currentBid) return;

    const updatedTeams = teams.map(team => {
      if (team.id === currentBid.teamId) {
        return {
          ...team,
          budget: team.budget - currentBid.amount,
          spent: team.spent + currentBid.amount,
          roster: [...team.roster, { ...currentPlayer, soldPrice: currentBid.amount, soldTo: team.id }]
        };
      }
      return team;
    });
    setTeams(updatedTeams);

    const updatedPlayers = players.map(p => 
      p.id === currentPlayer.id 
      ? { ...p, soldPrice: currentBid.amount, soldTo: currentBid.teamId, isUnsold: false } 
      : p
    );
    setPlayers(updatedPlayers);

    setStatus('WAITING');
    setCurrentPlayer(null);
    setCurrentBid(null);
  };

  const unsoldPlayer = () => {
    if (!currentPlayer) return;

    const updatedPlayers = players.map(p => 
      p.id === currentPlayer.id 
      ? { ...p, isUnsold: true, soldPrice: undefined, soldTo: undefined } 
      : p
    );
    setPlayers(updatedPlayers);

    setStatus('WAITING');
    setCurrentPlayer(null);
    setCurrentBid(null);
  };

  const updatePlayer = (id: string, updates: Partial<Player>) => {
    setPlayers(players.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const resetData = () => {
    if(confirm("Are you sure you want to PERMANENTLY delete all teams and reset the player list?")) {
        localStorage.removeItem('spl_players');
        localStorage.removeItem('spl_teams');
        setPlayers(MOCK_PLAYERS);
        setTeams([]);
        setStatus('WAITING');
        setCurrentPlayer(null);
        setCurrentBid(null);
    }
  };

  const resetAuctionOnly = () => {
    if(confirm("This will clear all bidding results (sold/unsold status) and reset team budgets, but keep the registered teams. Proceed?")) {
        const cleanedPlayers = players.map(p => ({
            ...p,
            soldPrice: undefined,
            soldTo: undefined,
            isUnsold: undefined
        }));
        
        const cleanedTeams = teams.map(t => ({
            ...t,
            budget: INITIAL_BUDGET,
            spent: 0,
            roster: []
        }));

        setPlayers(cleanedPlayers);
        setTeams(cleanedTeams);
        setStatus('WAITING');
        setCurrentPlayer(null);
        setCurrentBid(null);
        setTimer(15);
    }
  };

  const cancelAuction = () => {
    setStatus('WAITING');
    setCurrentPlayer(null);
    setCurrentBid(null);
  };

  const clearTeamsAndBids = () => {
    if(confirm("This will PERMANENTLY delete all registered teams and clear all auction results. The player list will be kept. Proceed?")) {
        const cleanedPlayers = players.map(p => ({
            ...p,
            soldPrice: undefined,
            soldTo: undefined,
            isUnsold: undefined
        }));
        setPlayers(cleanedPlayers);
        setTeams([]);
        setStatus('WAITING');
        setCurrentPlayer(null);
        setCurrentBid(null);
    }
  };

  const resetTeam = (teamId: string) => {
    const team = teams.find(t => t.id === teamId);
    if (!team) return;

    if (confirm(`Are you sure you want to reset ${team.name}? All their players will be released back to the auction.`)) {
      // Release players
      const rosterPlayerIds = team.roster.map(p => p.id);
      const updatedPlayers = players.map(p => 
        rosterPlayerIds.includes(p.id) 
        ? { ...p, soldTo: undefined, soldPrice: undefined, isUnsold: false } 
        : p
      );
      setPlayers(updatedPlayers);

      // Reset team
      const updatedTeams = teams.map(t => 
        t.id === teamId 
        ? { ...t, budget: INITIAL_BUDGET, spent: 0, roster: [] } 
        : t
      );
      setTeams(updatedTeams);
    }
  };

  const resetUnsoldPlayers = () => {
    if (confirm("Bring all unsold players back into the auction pool?")) {
      const updatedPlayers = players.map(p => 
        p.isUnsold ? { ...p, isUnsold: false } : p
      );
      setPlayers(updatedPlayers);
    }
  };

  const releasePlayer = (playerId: string) => {
    const player = players.find(p => p.id === playerId);
    if (!player) return;

    // Remove from team roster if sold
    if (player.soldTo) {
      setTeams(teams.map(t => t.id === player.soldTo ? {
        ...t,
        budget: t.budget + (player.soldPrice || 0),
        spent: t.spent - (player.soldPrice || 0),
        roster: t.roster.filter(p => p.id !== playerId)
      } : t));
    }

    // Reset player status
    setPlayers(players.map(p => p.id === playerId ? {
      ...p,
      soldTo: undefined,
      soldPrice: undefined,
      isUnsold: false
    } : p));
  };

  const updateTeam = (id: string, updates: Partial<Team>) => {
    setTeams(teams.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  return (
    <AuctionContext.Provider value={{
      players, teams, status, currentPlayer, currentBid, timer, activeTeamId,
      registerTeam, approveTeam, rejectTeam, setActiveTeamId,
      startAuction, placePlayerOnAuction, placeBid, soldPlayer, unsoldPlayer, updatePlayer, resetData, resetAuctionOnly, cancelAuction, clearTeamsAndBids, resetTeam, resetUnsoldPlayers, releasePlayer, updateTeam
    }}>
      {children}
    </AuctionContext.Provider>
  );
};

export const useAuction = () => {
  const context = useContext(AuctionContext);
  if (!context) throw new Error("useAuction must be used within AuctionProvider");
  return context;
};