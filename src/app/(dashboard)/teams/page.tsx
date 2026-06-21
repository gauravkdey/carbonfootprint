"use client";

import { useState, useEffect } from "react";
import { Users, Plus, Shield } from "lucide-react";

interface Team {
  id: string;
  name: string;
  description: string | null;
  role: string;
  joinedAt: string;
}

export default function TeamsPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamDescription, setNewTeamDescription] = useState("");

  const fetchTeams = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/teams");
      if (res.ok) {
        const data = await res.json();
        setTeams(data);
      }
    } catch (error) {
      console.error("Failed to load teams", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  const handleCreateTeam = async (e: any) => {
    e.preventDefault();
    if (!newTeamName) return;

    try {
      const res = await fetch("/api/teams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newTeamName, description: newTeamDescription }),
      });

      if (res.ok) {
        setIsCreating(false);
        setNewTeamName("");
        setNewTeamDescription("");
        fetchTeams();
      }
    } catch (error) {
      console.error("Error creating team:", error);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading teams...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Team Management</h2>
          <p className="text-muted-foreground">Collaborate with others to reduce your collective carbon footprint.</p>
        </div>
        {!isCreating && (
          <button onClick={() => setIsCreating(true)} className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2 gap-2">
            <Plus className="h-4 w-4" /> Create Team
          </button>
        )}
      </div>

      {isCreating && (
        <div className="rounded-xl border border-primary/50 bg-card text-card-foreground shadow-md">
          <form onSubmit={handleCreateTeam}>
            <div className="flex flex-col space-y-1.5 p-6">
              <h3 className="font-semibold leading-none tracking-tight">Create a New Team</h3>
              <p className="text-sm text-muted-foreground">Set up a team to track emissions together.</p>
            </div>
            <div className="p-6 pt-0 space-y-4">
              <div className="space-y-2">
                <label htmlFor="name" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Team Name</label>
                <input
                  id="name"
                  className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="e.g. Green Innovators"
                  value={newTeamName}
                  onChange={(e: any) => setNewTeamName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Description (Optional)</label>
                <textarea
                  id="description"
                  className="flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="What is this team about?"
                  value={newTeamDescription}
                  onChange={(e: any) => setNewTeamDescription(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
            <div className="flex items-center p-6 pt-0 justify-end gap-3">
              <button type="button" className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2" onClick={() => setIsCreating(false)}>
                Cancel
              </button>
              <button type="submit" className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2" disabled={!newTeamName}>
                Create Team
              </button>
            </div>
          </form>
        </div>
      )}

      {teams.length === 0 && !isCreating ? (
        <div className="flex flex-col items-center justify-center p-12 text-center border-dashed border rounded-xl bg-card text-card-foreground">
          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
            <Users className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-xl font-semibold mb-2">No teams yet</h3>
          <p className="text-muted-foreground max-w-sm mb-6">
            You aren't a member of any teams. Create one to start collaborating on sustainability goals!
          </p>
          <button className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-primary text-primary-foreground shadow hover:bg-primary/90 h-9 px-4 py-2" onClick={() => setIsCreating(true)}>Create Your First Team</button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <div key={team.id} className="flex flex-col hover:shadow-md transition-shadow rounded-xl border bg-card text-card-foreground shadow">
              <div className="flex flex-col space-y-1.5 p-6">
                <div className="flex justify-between items-start">
                  <h3 className="font-semibold leading-none tracking-tight text-xl line-clamp-1">{team.name}</h3>
                  <div className="flex items-center gap-1 text-xs font-medium px-2 py-1 bg-primary/10 text-primary rounded-full">
                    {team.role === "OWNER" && <Shield className="h-3 w-3" />}
                    {team.role}
                  </div>
                </div>
                {team.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-2">{team.description}</p>
                )}
              </div>
              <div className="p-6 pt-0 flex-1">
                <div className="text-sm text-muted-foreground flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Joined {new Date(team.joinedAt).toLocaleDateString()}
                </div>
              </div>
              <div className="flex items-center p-6 pt-4 border-t">
                <button className="w-full inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors bg-secondary text-secondary-foreground hover:bg-secondary/80 h-9 px-4 py-2">
                  View Dashboard
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
