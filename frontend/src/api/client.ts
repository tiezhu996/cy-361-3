import { API_BASE_URL } from "../constants/app";
import type { OverviewResponse, Equipment, Reservation, DaySchedule, CreateReservationRequest, ApproveReservationRequest } from "../types";

export async function fetchOverview(): Promise<OverviewResponse> {
  const response = await fetch(`${API_BASE_URL}/overview`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Overview request failed: ${response.status}`);
  }

  return response.json() as Promise<OverviewResponse>;
}

export async function fetchEquipments(): Promise<Equipment[]> {
  const response = await fetch(`${API_BASE_URL}/equipments`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Equipments request failed: ${response.status}`);
  }

  return response.json() as Promise<Equipment[]>;
}

export async function fetchDaySchedule(equipmentId: number, date: string): Promise<DaySchedule> {
  const response = await fetch(`${API_BASE_URL}/schedule?equipmentId=${equipmentId}&date=${date}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Schedule request failed: ${response.status}`);
  }

  return response.json() as Promise<DaySchedule>;
}

export async function createReservation(request: CreateReservationRequest): Promise<Reservation> {
  const response = await fetch(`${API_BASE_URL}/reservations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "预约提交失败" }));
    throw new Error(errorData.message || `Reservation request failed: ${response.status}`);
  }

  return response.json() as Promise<Reservation>;
}

export async function fetchReservations(status?: string): Promise<Reservation[]> {
  const url = status
    ? `${API_BASE_URL}/reservations?status=${status}`
    : `${API_BASE_URL}/reservations`;

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Reservations request failed: ${response.status}`);
  }

  return response.json() as Promise<Reservation[]>;
}

export async function approveReservation(request: ApproveReservationRequest): Promise<Reservation> {
  const response = await fetch(`${API_BASE_URL}/reservations/${request.id}/approve`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ status: request.status, approver: request.approver }),
  });

  if (!response.ok) {
    throw new Error(`Approval request failed: ${response.status}`);
  }

  return response.json() as Promise<Reservation>;
}
