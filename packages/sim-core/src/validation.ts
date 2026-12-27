/**
 * R13 A3: the stable codes and facts a refused action carries, so the UI can show its own localized words instead of a
 * raw `cell 123456` string. A leaf module: nothing here imports another sim-core module, so `works`, `zones`, `power`
 * and `orders` can all import it without a cycle.
 *
 * The English message stays exactly as it was: sim-core's tests and the CLI keep reading it.
 */
export type ValidationCode =
  | 'cell_is_road'
  | 'cell_is_railway'
  | 'road_along_railway'
  | 'cell_holds_structure'
  | 'structure_full_size'
  | 'cell_not_playable'
  | 'cell_has_works'
  | 'road_squeezes_buildings'
  | 'cell_already_zoned'
  | 'cell_not_buildable'
  | 'cell_already_formed'
  | 'cell_not_in_zone'
  | 'cell_off_grid'
  | 'zone_no_formable'
  | 'zone_no_cells_left'
  | 'zone_empty'
  | 'road_no_new'
  | 'road_needs_connection'
  | 'road_crosses_self'
  | 'station_own_pace'
  | 'structure_needs_forex'
  | 'high_intensity_locked'
  | 'high_intensity_needs_avenue'
  | 'cancel_no_unstarted'
  | 'power_import_cap'
  | 'crews_over_max'
  | 'attach_not_adjacent'
  | 'zone_protected'
  | 'zone_use_reserved'
  | 'cell_has_building'
  | 'cell_is_park'
  | 'park_kind_fixed'
  | 'nothing_to_upgrade'
  | 'nothing_to_firm'
  | 'fill_from_shore'
  | 'nothing_to_convert'
  | 'no_room_to_move'
  | 'zone_sold'
  | 'lot_too_big'
  | 'lot_not_empty'
  | 'lot_in_pieces'
  | 'lot_no_road'
  | 'lot_cuts_off'
  | 'lot_unsold'
  | 'buyers_spent'
  | 'no_buyer'
  | 'cell_protected_site'
  | 'bus_stops_count'
  | 'bus_stop_off_road'
  | 'bus_stops_not_joined'
  | 'bus_fleet_range'
  | 'bus_money'
  | 'held_by_neighbour'
  | 'gate_locked';

/** What a refusal is about: a cell, a zone, an order, a land-cover class, or a pair of numbers. */
export interface ValidationMeta {
  cell?: number;
  zone?: number;
  order?: number;
  landCover?: string;
  need?: number;
  have?: number;
  max?: number;
  used?: number;
  neighbour?: string;
  gateNameZh?: string;
  gateNameEn?: string;
  openerNameZh?: string;
  openerNameEn?: string;
}

/** A refused action: the code and facts the UI localizes, and the unchanged English message. */
export class SimValidationError extends Error {
  readonly code: ValidationCode;
  readonly meta: ValidationMeta;
  constructor(code: ValidationCode, message: string, meta: ValidationMeta = {}) {
    super(message);
    this.name = 'SimValidationError';
    this.code = code;
    this.meta = meta;
  }
}
