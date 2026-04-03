import { useState, useMemo } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { RouteErrorFallback } from "@/components/shared/route-error-fallback"
import { useQueries } from "@tanstack/react-query"
import { Plus, FloppyDisk } from "@phosphor-icons/react"
import { toast } from "sonner"
import { motion } from "motion/react"

import { pokemonDetailQueryOptions } from "@/api/query-options"
import { staggerContainer, staggerItem, fadeInUp } from "@/lib/motion-variants"
import { Button } from "@/components/ui/button"
import { useTeamStore } from "@/store/team"
import { TeamSlots } from "@/features/team-builder/components/team-slots"
import { CoverageGrid } from "@/features/team-builder/components/coverage-grid"
import { PokemonPicker } from "@/features/team-builder/components/pokemon-picker"
import { TeamSaveDialog } from "@/features/team-builder/components/team-save-dialog"
import { TeamList } from "@/features/team-builder/components/team-list"
import { useTeamAnalysis } from "@/features/team-builder/hooks/use-team-analysis"
import { formatPokemonName } from "@/lib/formatters"

export const Route = createFileRoute("/team")({
  component: TeamPage,
  errorComponent: RouteErrorFallback,
})

function TeamPage() {
  const [showPicker, setShowPicker] = useState(false)
  const [showSaveDialog, setShowSaveDialog] = useState(false)

  const {
    teams,
    activeTeamId,
    createTeam,
    deleteTeam,
    setActiveTeam,
    addMember,
    removeMember,
    getActiveTeam,
  } = useTeamStore()

  const activeTeam = getActiveTeam()
  const members = activeTeam?.members ?? []

  const pokemonQueries = useQueries({
    queries: members.map((id) => pokemonDetailQueryOptions(id)),
  })

  const memberTypeData = useMemo(
    () =>
      pokemonQueries
        .filter((q) => q.data !== undefined)
        .map((q) => ({
          types: q.data!.types.map((t) => t.type.name),
        })),
    [pokemonQueries],
  )

  const analysis = useTeamAnalysis(memberTypeData)

  const ensureActiveTeam = (): string => {
    if (activeTeamId && teams.some((t) => t.id === activeTeamId)) {
      return activeTeamId
    }
    const id = createTeam("Team 1")
    setActiveTeam(id)
    return id
  }

  const handleAddPokemon = (pokemonId: number) => {
    const teamId = ensureActiveTeam()
    addMember(teamId, pokemonId)

    const match = pokemonQueries.find(
      (q) => q.data?.id === pokemonId,
    )
    const name = match?.data?.name
    toast.success(
      name
        ? `${formatPokemonName(name)} added to team`
        : "Pokemon added to team",
    )
  }

  const handleRemovePokemon = (pokemonId: number) => {
    if (!activeTeamId) return
    const match = pokemonQueries.find((q) => q.data?.id === pokemonId)
    const name = match?.data?.name
    removeMember(activeTeamId, pokemonId)
    toast.success(
      name
        ? `${formatPokemonName(name)} removed from team`
        : "Pokemon removed from team",
    )
  }

  const handleSaveTeam = (name: string) => {
    if (activeTeamId) {
      const store = useTeamStore.getState()
      store.renameTeam(activeTeamId, name)
      toast.success(`Team saved as "${name}"`)
    } else {
      const id = createTeam(name)
      setActiveTeam(id)
      toast.success(`Team "${name}" created`)
    }
  }

  const handleLoadTeam = (id: string) => {
    setActiveTeam(id)
    const team = teams.find((t) => t.id === id)
    if (team) {
      toast.success(`Loaded "${team.name}"`)
    }
  }

  const handleDeleteTeam = (id: string) => {
    const team = teams.find((t) => t.id === id)
    deleteTeam(id)
    if (team) {
      toast.success(`Deleted "${team.name}"`)
    }
  }

  return (
    <motion.div
      className="container mx-auto px-4 py-8"
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
    >
      <motion.div className="flex items-center justify-between" variants={fadeInUp}>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Team Builder</h1>
          <p className="text-muted-foreground mt-1">
            Build your dream team of 6 Pok&eacute;mon and analyze type coverage.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSaveDialog(true)}
            disabled={members.length === 0}
          >
            <FloppyDisk size={14} data-icon="inline-start" />
            Save
          </Button>
          <Button
            size="sm"
            onClick={() => setShowPicker(true)}
            disabled={members.length >= 6}
          >
            <Plus size={14} data-icon="inline-start" />
            Add
          </Button>
        </div>
      </motion.div>

      <motion.section className="mt-8" variants={staggerItem}>
        <h2 className="mb-3 text-lg font-semibold">
          {activeTeam ? activeTeam.name : "New Team"}
        </h2>
        <TeamSlots
          members={members}
          onRemove={handleRemovePokemon}
          onAddClick={() => setShowPicker(true)}
        />
      </motion.section>

      <motion.section className="mt-8" variants={staggerItem}>
        <h2 className="mb-3 text-lg font-semibold">Type Coverage</h2>
        <CoverageGrid members={memberTypeData} />
        {analysis.weaknesses.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-medium text-red-500">
              Team Weaknesses (2+ members weak)
            </h3>
            <p className="text-muted-foreground mt-1 text-sm">
              {analysis.weaknesses
                .map((w) => `${w.type} (${w.count})`)
                .join(", ")}
            </p>
          </div>
        )}
        {analysis.gaps.length > 0 && (
          <div className="mt-3">
            <h3 className="text-sm font-medium text-yellow-500">
              Type Gaps (unresisted + 2+ weak)
            </h3>
            <p className="text-muted-foreground mt-1 text-sm">
              {analysis.gaps.join(", ")}
            </p>
          </div>
        )}
        {analysis.coverage.length > 0 && (
          <div className="mt-3">
            <h3 className="text-sm font-medium text-green-500">
              STAB Coverage
            </h3>
            <p className="text-muted-foreground mt-1 text-sm">
              {analysis.coverage.join(", ")}
            </p>
          </div>
        )}
      </motion.section>

      <motion.section className="mt-8" variants={staggerItem}>
        <h2 className="mb-3 text-lg font-semibold">Saved Teams</h2>
        <TeamList
          teams={teams}
          activeTeamId={activeTeamId}
          onLoad={handleLoadTeam}
          onDelete={handleDeleteTeam}
        />
      </motion.section>

      {showPicker && (
        <PokemonPicker
          onSelect={handleAddPokemon}
          onClose={() => setShowPicker(false)}
        />
      )}

      <TeamSaveDialog
        isOpen={showSaveDialog}
        onSave={handleSaveTeam}
        onClose={() => setShowSaveDialog(false)}
      />
    </motion.div>
  )
}
