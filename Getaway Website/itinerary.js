// itinerary.js — replacement (drop in)

const monthYearElement = document.getElementById('monthYear');
const datesElement = document.getElementById('dates');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

const selectedDateHeading = document.getElementById('selectedDate');
const itineraryField = document.getElementById('itineraryDetails');

// Read destination from URL parameters
const params = new URLSearchParams(window.location.search);
const destinationFromURL = params.get("destination");

if (destinationFromURL) {
  const destDisplay = document.getElementById("destinationDisplay");
  destDisplay.textContent = destinationFromURL;
}


let currentDate = new Date(); // controls which month is shown
let activeDateKey = null;     // currently selected date key (YYYY-MM-DD)

/**
 * Helper: format yyyy-mm-dd
 */
function toISODateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Update the calendar DOM for the month in currentDate
 */
function updateCalendar() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-based

  // First and last day of this month
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const totalDays = lastDayOfMonth.getDate();

  // Make Monday index 0 (since your header is Mon..Sun)
  // getDay(): 0=Sun,1=Mon,.. -> convert: Mon=0,...Sun=6
  const firstDayIndex = (firstDayOfMonth.getDay() + 6) % 7;
  const lastDayIndex = (lastDayOfMonth.getDay() + 6) % 7;

  // Month name display
  const monthYearString = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });
  monthYearElement.textContent = monthYearString;

  // Build the date cells with data-date attributes
  let html = '';

  // Previous month's trailing days (if any)
  for (let i = firstDayIndex; i > 0; i--) {
    // Day from previous month
    const prevDate = new Date(year, month, 1 - i);
    const iso = toISODateString(prevDate);
    html += `<div class="date inactive" data-date="${iso}">${prevDate.getDate()}</div>`;
  }

  // Current month days
  for (let d = 1; d <= totalDays; d++) {
    const thisDate = new Date(year, month, d);
    const iso = toISODateString(thisDate);
    const isToday = iso === toISODateString(new Date());
    const classes = ['date', isToday ? 'active' : ''].join(' ').trim();
    html += `<div class="${classes}" data-date="${iso}">${d}</div>`;
  }

  // Next month's leading days to fill the grid (so weeks are full)
  const trailingCount = 6 - lastDayIndex;
  for (let i = 1; i <= trailingCount; i++) {
    const nextDate = new Date(year, month + 1, i);
    const iso = toISODateString(nextDate);
    html += `<div class="date inactive" data-date="${iso}">${nextDate.getDate()}</div>`;
  }

  datesElement.innerHTML = html;

  // If there's an activeDateKey currently (and it's inside this rendered month),
  // ensure its cell shows .selected
  if (activeDateKey) {
    const selectedCell = datesElement.querySelector(`.date[data-date="${activeDateKey}"]`);
    // Remove any previous selected class
    datesElement.querySelectorAll('.date.selected').forEach(c => c.classList.remove('selected'));
    if (selectedCell) selectedCell.classList.add('selected');
  }
}

/**
 * Click handler using event delegation:
 * Any click on a .date element (even inactive) will select it.
 */
datesElement.addEventListener('click', (ev) => {
  const cell = ev.target.closest('.date');
  if (!cell) return;

  // grab the ISO date string
  const iso = cell.getAttribute('data-date');
  if (!iso) return;

  // mark selection visually
  datesElement.querySelectorAll('.date.selected').forEach(c => c.classList.remove('selected'));
  cell.classList.add('selected');

  // set active key and update itinerary panel
  activeDateKey = iso;
  const [year, month, day] = iso.split('-');
const pretty = new Date(year, month - 1, day).toLocaleDateString('en-US', {
  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
});

  selectedDateHeading.textContent = pretty;

  // load saved itinerary (or empty)
  itineraryField.value = localStorage.getItem(activeDateKey) || '';
});

/**
 * Auto-save as user types (if a date is selected)
 */
itineraryField.addEventListener('input', () => {
  if (!activeDateKey) return;
  localStorage.setItem(activeDateKey, itineraryField.value);
});

/**
 * Prev / Next month controls
 */
prevBtn.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() - 1);
  updateCalendar();
});

nextBtn.addEventListener('click', () => {
  currentDate.setMonth(currentDate.getMonth() + 1);
  updateCalendar();
});


// initialize
updateCalendar();

