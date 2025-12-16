import { api } from "./client";

export type Incident = {
  id: string;
  title: string;
  severity: number;
  status: "open" | "in_progress" | "resolved";
  created_at: string;
};

export function listIncidents(status?: string) {
  const q = status ? `?status_filter=${encodeURIComponent(status)}` : "";
  return api<Incident[]>(`/incidents${q}`);
}

export function createIncident(title: string, severity: number) {
  return api<Incident>("/incidents", {
    method: "POST",
    body: JSON.stringify({ title, severity }),
  });
}

export function patchIncident(id: string, status: Incident["status"]) {
  return api<Incident>(`/incidents/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

