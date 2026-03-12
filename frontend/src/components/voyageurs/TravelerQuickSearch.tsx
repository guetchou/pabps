"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { VesselMovement } from "@/types";

interface TravelerQuickSearchProps {
  movements: VesselMovement[];
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function getMovementDateTime(movement: VesselMovement): string | null {
  if (movement.board_view === "arrival") {
    return (
      movement.actual_arrival ||
      movement.estimated_arrival ||
      movement.scheduled_arrival ||
      movement.actual_departure ||
      movement.estimated_departure ||
      movement.scheduled_departure
    );
  }

  return (
    movement.actual_departure ||
    movement.estimated_departure ||
    movement.scheduled_departure ||
    movement.actual_arrival ||
    movement.estimated_arrival ||
    movement.scheduled_arrival
  );
}

function getTrackingHref(movement: VesselMovement): string {
  const params = new URLSearchParams();
  params.set("movement", String(movement.id));
  if (movement.route) params.set("route", movement.route);
  return `/suivi-bateaux?${params.toString()}`;
}

function getDateValue(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export default function TravelerQuickSearch({ movements }: TravelerQuickSearchProps) {
  const router = useRouter();
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");

  const destinations = useMemo(() => {
    const values = new Set<string>();

    for (const movement of movements) {
      movement.route
        .split("<->")
        .map((part) => part.trim())
        .filter(Boolean)
        .forEach((part) => values.add(part));
      if (movement.departure_port) values.add(movement.departure_port);
      if (movement.arrival_port) values.add(movement.arrival_port);
    }

    return Array.from(values).sort((a, b) => a.localeCompare(b, "fr"));
  }, [movements]);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedDestination = normalize(destination);
    const matches = movements
      .filter((movement) => {
        if (normalizedDestination) {
          const haystack = [
            movement.route,
            movement.departure_port,
            movement.arrival_port,
            movement.vessel_name,
          ]
            .join(" ")
            .toLowerCase();
          if (!normalize(haystack).includes(normalizedDestination)) return false;
        }

        if (date && getDateValue(getMovementDateTime(movement)) !== date) return false;
        return true;
      })
      .sort((a, b) => {
        const aDate = getMovementDateTime(a);
        const bDate = getMovementDateTime(b);
        if (!aDate && !bDate) return 0;
        if (!aDate) return 1;
        if (!bDate) return -1;
        return new Date(aDate).getTime() - new Date(bDate).getTime();
      });

    if (matches[0]) {
      router.push(getTrackingHref(matches[0]));
      return;
    }

    const params = new URLSearchParams();
    if (date) params.set("date", date);
    if (destination) params.set("route", destination);
    const query = params.toString();
    router.push(query ? `/suivi-bateaux?${query}` : "/suivi-bateaux");
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 grid gap-4">
      <div>
        <label htmlFor="traveler-destination" className="mb-2 block text-sm text-slate-700">
          Destination
        </label>
        <select
          id="traveler-destination"
          value={destination}
          onChange={(event) => setDestination(event.target.value)}
          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-950 outline-none"
        >
          <option value="">Toutes les destinations</option>
          {destinations.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="traveler-date" className="mb-2 block text-sm text-slate-700">
          Date
        </label>
        <input
          id="traveler-date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-950 outline-none"
        />
      </div>

      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-800 px-4 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-emerald-900"
      >
        <Search className="h-4 w-4" />
        Rechercher ma traversee
      </button>
    </form>
  );
}
