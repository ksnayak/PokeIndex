import { useTeamStore } from "@/store/team";

const initialState = useTeamStore.getState();

describe("useTeamStore", () => {
  beforeEach(() => {
    useTeamStore.setState(initialState, true);
  });

  describe("createTeam", () => {
    it("returns an id and adds the team", () => {
      const id = useTeamStore.getState().createTeam("Team Rocket");
      expect(typeof id).toBe("string");
      expect(id.length).toBeGreaterThan(0);

      const { teams } = useTeamStore.getState();
      expect(teams).toHaveLength(1);
      expect(teams[0]).toEqual({
        id,
        name: "Team Rocket",
        members: [],
      });
    });
  });

  describe("deleteTeam", () => {
    it("removes the team by id", () => {
      const id = useTeamStore.getState().createTeam("Team Rocket");
      useTeamStore.getState().deleteTeam(id);
      expect(useTeamStore.getState().teams).toHaveLength(0);
    });

    it("clears activeTeamId when the active team is deleted", () => {
      const id = useTeamStore.getState().createTeam("Team Rocket");
      useTeamStore.getState().setActiveTeam(id);
      useTeamStore.getState().deleteTeam(id);
      expect(useTeamStore.getState().activeTeamId).toBeNull();
    });

    it("preserves activeTeamId when a different team is deleted", () => {
      const id1 = useTeamStore.getState().createTeam("Team Rocket");
      const id2 = useTeamStore.getState().createTeam("Team Aqua");
      useTeamStore.getState().setActiveTeam(id1);
      useTeamStore.getState().deleteTeam(id2);
      expect(useTeamStore.getState().activeTeamId).toBe(id1);
    });
  });

  describe("renameTeam", () => {
    it("changes the team name", () => {
      const id = useTeamStore.getState().createTeam("Team Rocket");
      useTeamStore.getState().renameTeam(id, "Team Magma");
      expect(useTeamStore.getState().teams[0].name).toBe("Team Magma");
    });
  });

  describe("addMember", () => {
    it("adds a pokemon to the team", () => {
      const id = useTeamStore.getState().createTeam("Team Rocket");
      useTeamStore.getState().addMember(id, 25);
      expect(useTeamStore.getState().teams[0].members).toEqual([25]);
    });

    it("does nothing if team already has 6 members", () => {
      const id = useTeamStore.getState().createTeam("Full Team");
      useTeamStore.setState({
        teams: [{ id, name: "Full Team", members: [1, 2, 3, 4, 5, 6] }],
      });
      useTeamStore.getState().addMember(id, 25);
      expect(useTeamStore.getState().teams[0].members).toEqual([
        1, 2, 3, 4, 5, 6,
      ]);
    });

    it("does nothing if pokemon is already in team", () => {
      const id = useTeamStore.getState().createTeam("Team Rocket");
      useTeamStore.getState().addMember(id, 25);
      useTeamStore.getState().addMember(id, 25);
      expect(useTeamStore.getState().teams[0].members).toEqual([25]);
    });
  });

  describe("removeMember", () => {
    it("removes a pokemon from the team", () => {
      const id = useTeamStore.getState().createTeam("Team Rocket");
      useTeamStore.getState().addMember(id, 25);
      useTeamStore.getState().addMember(id, 1);
      useTeamStore.getState().removeMember(id, 25);
      expect(useTeamStore.getState().teams[0].members).toEqual([1]);
    });
  });

  describe("getActiveTeam", () => {
    it("returns the active team", () => {
      const id = useTeamStore.getState().createTeam("Team Rocket");
      useTeamStore.getState().setActiveTeam(id);
      const activeTeam = useTeamStore.getState().getActiveTeam();
      expect(activeTeam).toBeDefined();
      expect(activeTeam?.name).toBe("Team Rocket");
      expect(activeTeam?.id).toBe(id);
    });

    it("returns undefined when no active team is set", () => {
      useTeamStore.getState().createTeam("Team Rocket");
      expect(useTeamStore.getState().getActiveTeam()).toBeUndefined();
    });
  });
});
