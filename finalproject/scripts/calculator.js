document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('remittance-form');
  const vehicleSelect = document.getElementById('vehicle-type');
  const countInput = document.getElementById('vehicle-count');
  const costInput = document.getElementById('conversion-cost');
  const remittanceInput = document.getElementById('daily-remittance');
  const chargingInput = document.getElementById('daily-charging');
  const maintenancePctInput = document.getElementById('maintenance-pct');
  const daysInput = document.getElementById('working-days');

  const paybackMonthsEl = document.getElementById('payback-months');
  const paybackDaysEl = document.getElementById('payback-days');
  const totalInvestmentEl = document.getElementById('total-investment');
  const monthlyChargingEl = document.getElementById('monthly-charging');
  const monthlyMaintenanceEl = document.getElementById('monthly-maintenance');
  const netDailyEl = document.getElementById('net-daily');
  const netMonthlyEl = document.getElementById('net-monthly');
  const monthlyFuelSavingsEl = document.getElementById('monthly-fuel-savings');

  if (!form) return;

  const formatNaira = (amount) =>
    `₦${Math.round(amount).toLocaleString('en-NG')}`;

  function getSelectedPetrolBenchmark() {
    const selectedOption = vehicleSelect.options[vehicleSelect.selectedIndex];
    return Number(selectedOption.dataset.petrol) || 15000;
  }

  function calculateRecovery() {
    const vehicleCount = Math.max(1, Math.floor(Number(countInput.value) || 1));
    const unitCost = Math.max(0, Number(costInput.value) || 0);
    const dailyRemittance = Math.max(0, Number(remittanceInput.value) || 0);
    const dailyCharging = Math.max(0, Number(chargingInput.value) || 0);
    const maintenancePct = Math.min(100, Math.max(0, Number(maintenancePctInput.value) || 0));
    const workingDays = Math.min(31, Math.max(1, Number(daysInput.value) || 30));
    const petrolBenchmark = getSelectedPetrolBenchmark();

    const totalConversionCost = unitCost * vehicleCount;
    const grossMonthlyRemittance = dailyRemittance * vehicleCount * workingDays;
    const monthlyCharging = dailyCharging * vehicleCount * workingDays;
    const monthlyMaintenance = grossMonthlyRemittance * (maintenancePct / 100);

    const netMonthly = grossMonthlyRemittance - monthlyCharging - monthlyMaintenance;
    const netDaily = netMonthly / workingDays;

    const dailyTotalVehicleCost = dailyCharging + (dailyRemittance * (maintenancePct / 100));
    const monthlyFuelSavings = Math.max(0, petrolBenchmark - dailyTotalVehicleCost) * vehicleCount * workingDays;

    totalInvestmentEl.textContent = `${formatNaira(totalConversionCost)} (${vehicleCount} ${vehicleCount === 1 ? 'vehicle' : 'vehicles'})`;
    monthlyChargingEl.textContent = `${formatNaira(monthlyCharging)} / month`;
    monthlyMaintenanceEl.textContent = `${formatNaira(monthlyMaintenance)} / month (${maintenancePct}% of remittance)`;
    netDailyEl.textContent = `${formatNaira(netDaily)} / day`;
    netMonthlyEl.textContent = `${formatNaira(netMonthly)} / month (${workingDays} days)`;
    monthlyFuelSavingsEl.textContent = `${formatNaira(monthlyFuelSavings)} / month`;

    if (netMonthly <= 0) {
      paybackMonthsEl.textContent = 'No payback at current expenses';
      paybackDaysEl.textContent =
        'Charging cost plus maintenance reserve equals or exceeds daily remittance. Adjust remittance or percentages to test.';
      return;
    }

    const monthsToRecover = totalConversionCost / netMonthly;
    const daysToRecover = monthsToRecover * workingDays;

    paybackMonthsEl.textContent = `~${monthsToRecover.toFixed(1)} months`;
    paybackDaysEl.textContent = `About ${Math.ceil(daysToRecover)} active working days at ${formatNaira(netDaily)} net/day.`;
  }

  vehicleSelect.addEventListener('change', () => {
    const selectedOption = vehicleSelect.options[vehicleSelect.selectedIndex];
    if (selectedOption.dataset.cost) costInput.value = selectedOption.dataset.cost;
    if (selectedOption.dataset.remit) remittanceInput.value = selectedOption.dataset.remit;
    calculateRecovery();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    calculateRecovery();
  });

  [countInput, costInput, remittanceInput, chargingInput, maintenancePctInput, daysInput].forEach((input) => {
    input.addEventListener('input', calculateRecovery);
  });

  calculateRecovery();
});