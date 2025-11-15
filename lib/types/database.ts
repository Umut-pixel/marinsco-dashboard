export interface ShipDataRow {
  id?: string | null;
  MailID: string | null;
  shipName: string | null;
  DWT: number | null;
  DWWC: number | null;
  SummerDraft: number | null;
  Position: string | null;
  Open_Date: string | null;
  Holds: number | null;
  Gear: string | null;
  GrabFitted: boolean | null;
  EmailDate: string | null;
  Remarks: string | null;
}

export interface CargoDataRow {
  id?: string | null;
  MailID: string | null;
  EmailDate: string | null;
  CargoName: string | null;
  QuantityMT: number | null;
  StowageFactor: number | null;
  Port: string | null;
  DischargePort: string | null;
  LaycanStart: string | null;
  LaycanEnd: string | null;
  Broker: string | null;
  Remarks: string | null;
}

export interface ShipItem {
  id: string;
  name: string;
  type: string;
  capacity: string;
  status: "excellent" | "good" | "medium" | "low";
  location: string;
  estimatedARR: string;
  connection: "very-strong" | "strong" | "good" | "weak";
  tags: string[];
  dwt?: number | null;
  draft?: number | null;
  holds?: number | null;
  gear?: string | null;
  grabFitted?: boolean | null;
  openDate?: string | null;
  mailId?: string | null;
  emailDate?: string | null;
  remarks?: string | null;
  dwwc?: number | null;
  matchResult?: string | null;
  matchLabel?: string | null;
  matchRank?: number | null;
  matchUpdatedAt?: string | null;
}

export interface CargoItem {
  id: string;
  name: string;
  type: string;
  weight: string;
  destination: string;
  status: "excellent" | "good" | "medium" | "low";
  estimatedValue: string;
  connection: "very-strong" | "strong" | "good" | "weak";
  tags: string[];
  quantityMT?: number | null;
  stowageFactor?: number | null;
  port?: string | null;
  dischargePort?: string | null;
  laycanStart?: string | null;
  laycanEnd?: string | null;
  broker?: string | null;
  emailDate?: string | null;
  mailId?: string | null;
  remarks?: string | null;
  matchResult?: string | null;
  matchLabel?: string | null;
  matchRank?: number | null;
  matchUpdatedAt?: string | null;
}

export interface ParsingDataRow {
  id: string;
  ship_id: string;
  cargo_id: string;
  shipId?: string | null;
  cargoId?: string | null;
  ship_name: string | null;
  ship_type: string | null;
  overall_result: string | null;
  missing_fields: string | null;
  notes: string | null;
  time_match: boolean | null;
  geo_match: boolean | null;
  capacity_match: boolean | null;
  updated_at: string | null;
}

export interface MatchItem {
  id: string;
  shipId: string;
  cargoId: string;
  name: string;
  type: string;
  connection: "very-strong" | "strong" | "good" | "weak";
  tags: string[];
  notes?: string | null;
  scoreSummary: {
    time?: boolean | null;
    geo?: boolean | null;
    capacity?: boolean | null;
  };
  updatedAt?: string | null;
  overallResult?: string | null;
  compatibilityRank: number;
  compatibilityLabel: string;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
  offset: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface CargoDetailPayload {
  cargo: CargoItem | null;
  matches: MatchItem[];
  relatedShips: ShipItem[];
}

export interface ShipDetailPayload {
  ship: ShipItem | null;
  matches: MatchItem[];
  relatedCargo: CargoItem[];
}
