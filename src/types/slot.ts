// types/slot.ts
export interface SlotPrice {
  min_km: number;
  max_km: number;
  price: number;
}

export interface AddZoneSlotPayload {
  app_user_id: number;
  zone_id: number;
  slot_date: string; // YYYY-MM-DD
  slot_timing: string;
  slot_price: SlotPrice[];
  min_gaurantee_amount: number;
  no_of_people: number;
}