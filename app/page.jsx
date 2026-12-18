"use client";
import { useState } from "react";
import { usePlantSearch } from "@/hooks/usePlantSearch";
import { useChat } from "@/hooks/useChat";
import { getPlant } from "@/lib/api";
import Hero from "@/components/Hero";
import SearchBar from "@/components/SearchBar";
import PopularPlants from "@/components/PopularPlants";
import PlantGrid from "@/components/PlantGrid";
import EmptyState from "@/components/EmptyState";
import PlantDetail from "@/components/PlantDetail";
import Assistant from "@/components/Assistant";

export default function Home() {
  const search = usePlantSearch();
  const chat = useChat();
  const [plant, setPlant] = useState(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [error, setError] = useState("");

  async function openPlant(id) {
    setError("");
    try { setPlant(await getPlant(id)); window.scrollTo({ top: 0 }); }
    catch (e) { setError(e.message); }
  }

  function askAbout(question) {
    setAssistantOpen(true);
    chat.send(question, null);
  }

  return (
    <>
      {!plant && (
        <Hero>
          <SearchBar value={search.query} onChange={search.setQuery} />
          <PopularPlants onPick={search.setQuery} />
        </Hero>
      )}

      <main className="wrap">
        {(error || search.error) && <p className="note">{error || search.error}</p>}

        {!plant && (
          <>
            {search.loading && <p className="note">Loading…</p>}
            {search.results.length > 0 && <PlantGrid plants={search.results} onOpen={openPlant} />}
            {!search.loading && !search.results.length && (
              <EmptyState
                query={search.query}
                onAsk={() => askAbout(`Give me a growing guide for ${search.query}: sunlight, water, soil, temperature, time to harvest, common problems.`)}
              />
            )}
          </>
        )}

        {plant && (
          <PlantDetail
            plant={plant}
            onBack={() => setPlant(null)}
            onAsk={() => askAbout(`Give me a full growing guide for ${plant.name} (${plant.botanical}), including common pests, diseases and mistakes.`)}
          />
        )}
      </main>

      {!assistantOpen && <button className="fab" onClick={() => setAssistantOpen(true)}>Ask the assistant</button>}
      {assistantOpen && <Assistant chat={chat} onClose={() => setAssistantOpen(false)} />}
    </>
  );
}