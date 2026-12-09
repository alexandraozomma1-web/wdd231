import {
    formatNaira,
    saveStationState,
    loadStationState,
    getSpareBatteryRange
} from './station-utils.js';

document.addEventListener('DOMContentLoaded', () => {
    const setupsGrid = document.getElementById('setups-grid');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const modal = document.getElementById('setup-modal');
    const modalClose = document.getElementById('modal-close');
    const modalCategory = document.getElementById('modal-category');
    const modalTitle = document.getElementById('modal-title');
    const modalCost = document.getElementById('modal-cost');
    const modalCapacity = document.getElementById('modal-capacity');
    const modalDetails = document.getElementById('modal-details');

    const stationForm = document.getElementById('station-form');
    const stationModelSelect = document.getElementById('station-model');
    const stationCostInput = document.getElementById('station-setup-cost');
    const dailyVehiclesInput = document.getElementById('daily-vehicles');
    const chargeFeeInput = document.getElementById('charge-fee');
    const staffPctInput = document.getElementById('staff-pct');
    const stationMaintPctInput = document.getElementById('station-maint-pct');
    const backupOpsPctInput = document.getElementById('backup-ops-pct');
    const swapVehiclesInput = document.getElementById('swap-vehicles');

    const stationPaybackMonthsEl = document.getElementById('station-payback-months');
    const stationPaybackAnnualEl = document.getElementById('station-payback-annual');
    const stationTotalCostEl = document.getElementById('station-total-cost');
    const stationGrossMonthlyEl = document.getElementById('station-gross-monthly');
    const stationStaffCostEl = document.getElementById('station-staff-cost');
    const stationMaintCostEl = document.getElementById('station-maint-cost');
    const stationBackupCostEl = document.getElementById('station-backup-cost');
    const stationNetMonthlyEl = document.getElementById('station-net-monthly');
    const spareBatteryGuideEl = document.getElementById('spare-battery-guide');

    let allSetups = [];
    let activeFilter = 'all';

    function applyFilterStyles(selectedCategory) {
        filterButtons.forEach((btn) => {
            const isMatch = btn.dataset.filter === selectedCategory;
            btn.classList.toggle('is-active', isMatch);
            btn.classList.toggle('btl-action-primary', isMatch);
            btn.classList.toggle('btl-action-secondary', !isMatch);
        });
    }

    function renderSetups(items) {
        if (!setupsGrid) return;

        if (!items.length) {
            setupsGrid.innerHTML = '<p>No items match this category.</p>';
            return;
        }

        setupsGrid.innerHTML = items
            .map(
                (item) => `
        <article class="btl-tile clickable-tile" data-id="${item.id}" tabindex="0" role="button" aria-label="Inspect ${item.name}">
          <span class="tag">${item.category}</span>
          <h3>${item.name}</h3>
          <p class="setup-price"><strong>${formatNaira(item.cost)}</strong></p>
          <p class="setup-cap">${item.capacity}</p>
          <p>${item.summary}</p>
          <span class="tile-cta-link">Click box for real-life notes &amp; specs &rarr;</span>
        </article>
      `
            )
            .join('');
    }

    function applyCurrentFilter() {
        applyFilterStyles(activeFilter);
        const filtered =
            activeFilter === 'all'
                ? allSetups
                : allSetups.filter((item) => item.category === activeFilter);
        renderSetups(filtered);
    }

    function openSetupModal(item) {
        if (!modal || !item) return;
        modalCategory.textContent = item.category;
        modalTitle.textContent = item.name;
        modalCost.textContent = `Estimated Benchmark: ${formatNaira(item.cost)}`;
        modalCapacity.textContent = `Capacity / Rating: ${item.capacity}`;

        const realWorldNote = item.realWorldTip
            ? `
        <div class="real-world-box">
          <strong>Real-Life Operation Note:</strong>
          <p>${item.realWorldTip}</p>
        </div>
      `
            : '';

        modalDetails.innerHTML = `<p>${item.details}</p>${realWorldNote}`;
        modal.showModal();
    }

    function persistCurrentState() {
        if (!stationForm) return;
        saveStationState({
            activeFilter,
            stationModel: stationModelSelect.value,
            stationSetupCost: stationCostInput.value,
            dailyVehicles: dailyVehiclesInput.value,
            chargeFee: chargeFeeInput.value,
            staffPct: staffPctInput.value,
            stationMaintPct: stationMaintPctInput.value,
            backupOpsPct: backupOpsPctInput.value,
            swapVehicles: swapVehiclesInput.value
        });
    }

    function restoreSavedState() {
        const saved = loadStationState();
        if (!saved) return;

        if (saved.activeFilter) activeFilter = saved.activeFilter;
        if (!stationForm) return;

        if (saved.stationModel) stationModelSelect.value = saved.stationModel;
        if (saved.stationSetupCost !== undefined) stationCostInput.value = saved.stationSetupCost;
        if (saved.dailyVehicles !== undefined) dailyVehiclesInput.value = saved.dailyVehicles;
        if (saved.chargeFee !== undefined) chargeFeeInput.value = saved.chargeFee;
        if (saved.staffPct !== undefined) staffPctInput.value = saved.staffPct;
        if (saved.stationMaintPct !== undefined) stationMaintPctInput.value = saved.stationMaintPct;
        if (saved.backupOpsPct !== undefined) backupOpsPctInput.value = saved.backupOpsPct;
        if (saved.swapVehicles !== undefined) swapVehiclesInput.value = saved.swapVehicles;
    }

    async function loadSetups() {
        if (!setupsGrid) return;
        try {
            const response = await fetch('data/setups.json');
            if (!response.ok) throw new Error('Unable to load station setups');
            allSetups = await response.json();
            applyCurrentFilter();
        } catch (error) {
            setupsGrid.innerHTML =
                '<p>Unable to load setup items right now. Please refresh or serve via a local web server.</p>';
        }
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            activeFilter = btn.dataset.filter;
            applyCurrentFilter();
            persistCurrentState();
        });
    });

    if (setupsGrid) {
        setupsGrid.addEventListener('click', (event) => {
            const card = event.target.closest('.clickable-tile');
            if (!card) return;
            const item = allSetups.find((entry) => entry.id === card.dataset.id);
            openSetupModal(item);
        });

        setupsGrid.addEventListener('keydown', (event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            const card = event.target.closest('.clickable-tile');
            if (!card) return;
            event.preventDefault();
            const item = allSetups.find((entry) => entry.id === card.dataset.id);
            openSetupModal(item);
        });
    }

    if (modalClose && modal) {
        modalClose.addEventListener('click', () => modal.close());
        modal.addEventListener('click', (event) => {
            if (event.target === modal) modal.close();
        });
    }

    function calculateStationRecovery() {
        if (!stationForm) return;

        const setupCost = Math.max(0, Number(stationCostInput.value) || 0);
        const dailyVehicles = Math.max(0, Number(dailyVehiclesInput.value) || 0);
        const chargeFee = Math.max(0, Number(chargeFeeInput.value) || 0);
        const staffPct = Math.min(100, Math.max(0, Number(staffPctInput.value) || 0));
        const maintPct = Math.min(100, Math.max(0, Number(stationMaintPctInput.value) || 0));
        const backupPct = Math.min(100, Math.max(0, Number(backupOpsPctInput.value) || 0));

        const daysPerMonth = 30;
        const grossMonthly = dailyVehicles * chargeFee * daysPerMonth;

        const staffCost = grossMonthly * (staffPct / 100);
        const maintCost = grossMonthly * (maintPct / 100);
        const backupCost = grossMonthly * (backupPct / 100);
        const netMonthly = grossMonthly - (staffCost + maintCost + backupCost);

        const { minSpare, maxSpare, count } = getSpareBatteryRange(swapVehiclesInput.value);

        stationTotalCostEl.textContent = formatNaira(setupCost);
        stationGrossMonthlyEl.textContent = `${formatNaira(grossMonthly)} / month (${dailyVehicles} vehicles × ${formatNaira(chargeFee)} × 30 days)`;
        stationStaffCostEl.textContent = `${formatNaira(staffCost)} / month (${staffPct}%)`;
        stationMaintCostEl.textContent = `${formatNaira(maintCost)} / month (${maintPct}%)`;
        stationBackupCostEl.textContent = `${formatNaira(backupCost)} / month (${backupPct}%)`;
        stationNetMonthlyEl.textContent = `${formatNaira(netMonthly)} / month`;
        spareBatteryGuideEl.textContent = `${minSpare}–${maxSpare} extra packs for ${count} swap vehicles (0.5x–1.5x guide)`;

        persistCurrentState();

        if (netMonthly <= 0) {
            stationPaybackMonthsEl.textContent = 'No payback at current expense %';
            stationPaybackAnnualEl.textContent =
                'Allocated expense percentages equal or exceed monthly charging revenue. Adjust daily vehicles, fee, or percentages.';
            return;
        }

        const monthsToRecover = setupCost / netMonthly;
        const yearsToRecover = monthsToRecover / 12;

        stationPaybackMonthsEl.textContent = `~${monthsToRecover.toFixed(1)} months`;
        stationPaybackAnnualEl.textContent = `About ${yearsToRecover.toFixed(1)} years at ${formatNaira(netMonthly)} net/month.`;
    }

    if (stationForm) {
        stationModelSelect.addEventListener('change', () => {
            const selected = stationModelSelect.options[stationModelSelect.selectedIndex];
            if (selected.dataset.cost) {
                stationCostInput.value = selected.dataset.cost;
            }
            calculateStationRecovery();
        });

        [
            stationCostInput,
            dailyVehiclesInput,
            chargeFeeInput,
            staffPctInput,
            stationMaintPctInput,
            backupOpsPctInput,
            swapVehiclesInput
        ].forEach((input) => {
            input.addEventListener('input', calculateStationRecovery);
        });
    }

    restoreSavedState();
    loadSetups();
    calculateStationRecovery();
});