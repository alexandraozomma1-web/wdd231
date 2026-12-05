const STORAGE_KEY = 'btl_station_state_v1';

export function formatNaira(amount) {
  return `₦${Math.round(amount).toLocaleString('en-NG')}`;
}

export function saveStationState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    // Ignore storage quota or private-browsing errors
  }
}

export function loadStationState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

export function getSpareBatteryRange(swapVehicles) {
  const safeCount = Math.max(0, Number(swapVehicles) || 0);
  return {
    minSpare: Math.ceil(safeCount * 0.5),
    maxSpare: Math.ceil(safeCount * 1.5),
    count: safeCount
  };
}