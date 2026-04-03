import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Team {
  id: string;
  name: string;
  members: number[];
}

interface TeamState {
  teams: Team[];
  activeTeamId: string | null;
  createTeam: (name: string) => string;
  deleteTeam: (id: string) => void;
  renameTeam: (id: string, name: string) => void;
  setActiveTeam: (id: string) => void;
  addMember: (teamId: string, pokemonId: number) => void;
  removeMember: (teamId: string, pokemonId: number) => void;
  getActiveTeam: () => Team | undefined;
}

const MAX_TEAM_SIZE = 6;

export const useTeamStore = create<TeamState>()(
  persist(
    (set, get) => ({
      teams: [],
      activeTeamId: null,
      createTeam: (name: string) => {
        const id = crypto.randomUUID();
        set({
          teams: [...get().teams, { id, name, members: [] }],
        });
        return id;
      },
      deleteTeam: (id: string) => {
        const { teams, activeTeamId } = get();
        set({
          teams: teams.filter((team) => team.id !== id),
          activeTeamId: activeTeamId === id ? null : activeTeamId,
        });
      },
      renameTeam: (id: string, name: string) => {
        set({
          teams: get().teams.map((team) =>
            team.id === id ? { ...team, name } : team,
          ),
        });
      },
      setActiveTeam: (id: string) => set({ activeTeamId: id }),
      addMember: (teamId: string, pokemonId: number) => {
        set({
          teams: get().teams.map((team) => {
            if (team.id !== teamId) return team;
            if (team.members.length >= MAX_TEAM_SIZE) return team;
            if (team.members.includes(pokemonId)) return team;
            return { ...team, members: [...team.members, pokemonId] };
          }),
        });
      },
      removeMember: (teamId: string, pokemonId: number) => {
        set({
          teams: get().teams.map((team) =>
            team.id === teamId
              ? {
                  ...team,
                  members: team.members.filter((id) => id !== pokemonId),
                }
              : team,
          ),
        });
      },
      getActiveTeam: () => {
        const { teams, activeTeamId } = get();
        return teams.find((team) => team.id === activeTeamId);
      },
    }),
    { name: "pokeindex-teams" },
  ),
);
