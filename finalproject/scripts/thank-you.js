document.addEventListener('DOMContentLoaded', () => {
    const summaryEl = document.getElementById('submission-summary');
    if (!summaryEl) return;

    const params = new URLSearchParams(window.location.search);

    const fields = [
        { key: 'partnerName', label: 'Name / Organization' },
        { key: 'partnerEmail', label: 'Email Address' },
        { key: 'partnerCity', label: 'Target City / Route Area' },
        { key: 'interestPath', label: 'Primary Interest' },
        { key: 'estimatedVehicles', label: 'Estimated Daily Vehicles' },
        { key: 'partnerNotes', label: 'Additional Notes' }
    ];

    const entries = fields
        .map((field) => {
            const value = params.get(field.key);
            if (!value || !value.trim()) return null;
            return { label: field.label, value: value.trim() };
        })
        .filter(Boolean);


    const escapeHtml = (str) =>
        str
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;');


    if (!entries.length) {
        summaryEl.innerHTML = `
      <h3>No Form Parameters Found</h3>
      <p>
        It looks like this page was opened directly without submitted form data. Go to
        <a href="infrastructure.html">Solar Charging Infrastructure</a> and submit the scenario request form to test URL search parameters.
      </p>
    `;
        return;
    }

    summaryEl.innerHTML = `
    <h3>Submitted Planning Details</h3>
    <ul class="spec-list results-list">
      ${entries
            .map(
                (entry) => `
        <li><strong>${entry.label}:</strong> <span>${entry.value}</span></li>
      `
            )
            .join('')}
    </ul>
  `;
});