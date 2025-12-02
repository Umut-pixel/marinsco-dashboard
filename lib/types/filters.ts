export interface CargoFilters {
  search?: string;
  status?: string;
  minQuantity?: number;
  maxQuantity?: number;
  laycanStart?: string;
  laycanEnd?: string;
  loadingPort?: string;
  cargoType?: string;
  readySpot?: boolean;
}

export interface ShipFilters {
  search?: string;
  status?: string;
  minDwt?: number;
  maxDwt?: number;
  openDateStart?: string;
  openDateEnd?: string;
  openArea?: string;
  geared?: string;
  vesselType?: string;
}


