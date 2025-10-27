let ws;
const spotTable = document.getElementById('spotTable').querySelector('tbody');
const futuresTable = document.getElementById('futuresTable').querySelector('tbody');

// GMX table
const gmxTableContainer = document.createElement('div');
gmxTableContainer.className = 'table-container';
gmxTableContainer.innerHTML = `
  <h2>GMX Top 10 Positions</h2>
  <table id="gmxTable">
    <thead>
      <tr>
        <th>Wallet</th><th>Pair</th><th>Size</th><th>Collateral</th>
        <th>Value</th><th>Leverage</th><th>Position</th><th>PNL</th>
      </tr>
    </thead>
    <tbody></tbody>
  </table>
`;
document.querySelector('.tables').appendChild(gmxTableContainer);
const gmxTable = gmxTableContainer.querySelector('tbody');

const statusDiv = document.getElementById('status');

// Timeframe selector
const timeframeSelect = document.createElement('select');
timeframeSelect.innerHTML = `
  <option value="24h">Current (24h)</option>
  <option value="1h">1 Hour</option>
  <option value="4h">4 Hours</option>
`;
timeframeSelect.onchange = () => changeTimeframe(timeframeSelect.value);
document.querySelector('.header').appendChild(timeframeSelect);

let currentTimeframe = '24h';

// WebSocket
function connectWS() {
  ws = new WebSocket(`ws://${window.location.host}`);
  ws.onopen = () => { statusDiv.textContent = '✅ Connected'; };
  ws.onclose = () => {
    statusDiv.textContent = '❌ Disconnected. Reconnecting...';
    setTimeout(connectWS, 3000);
  };
  ws.onmessage = msg => {
    const data = JSON.parse(msg.data);
    updateTable(spotTable, data.spot);
    updateTable(futuresTable, data.futures);
    updateGMXTable(gmxTable, data.gmx);
  };
}

// Update tables
function updateTable(tbody, rows){
  tbody.innerHTML = '';
  rows.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${r.symbol}</td>
      <td>${r.price}</td>
      <td>${r.volume}</td>
      <td>${r.ratio}</td>
      <td>${r.value||'-'}</td>
      <td>${r.leverage||'-'}</td>
      <td class="${r.position.toLowerCase()}">${r.position}</td>
      <td class="${r.metrics?.trend?.toLowerCase()||''}">${r.metrics?.trend||''}</td>
      <td class="${r.metrics?.sentiment?.toLowerCase()||''}">${r.metrics?.sentiment||''}</td>
    `;
    tbody.appendChild(tr);
  });
}

function updateGMXTable(tbody, rows){
  tbody.innerHTML = '';
  rows.forEach(r=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`
      <td>${r.wallet}</td>
      <td>${r.pair}</td>
      <td>${r.size}</td>
      <td>${r.collateral}</td>
      <td>${r.value}</td>
      <td>${r.leverage}</td>
      <td class="${r.position.toLowerCase()}">${r.position}</td>
      <td>${r.pnl}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Change timeframe
function changeTimeframe(tf){
  currentTimeframe=tf;
  statusDiv.textContent=`🔄 Displaying ${tf} data...`;
  fetch(`/api/spot`).then(res=>res.json()).then(data=>updateTable(spotTable,data));
  fetch(`/api/futures`).then(res=>res.json()).then(data=>updateTable(futuresTable,data));
  fetch(`/api/gmx`).then(res=>res.json()).then(data=>updateGMXTable(gmxTable,data));
}

connectWS();
