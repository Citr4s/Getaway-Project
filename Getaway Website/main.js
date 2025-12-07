export default class BudgetTracker {
  constructor(querySelectorString) {
    this.root = document.querySelector(querySelectorString);
    this.root.innerHTML = BudgetTracker.html();

    this.root.querySelector(".new-entry").addEventListener("click", () => {
      this.onNewEntryBtnClick();
    });

    this.load();
  }

  static html() {
    return `
      <table class="budget-tracker">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Type</th>
            <th>Amount</th>
            <th></th>
          </tr>
        </thead>

        <tbody class="entries">
        </tbody>

        <tbody>
          <tr>
            <td colspan="5" class="controls">
              <button type="button" class="new-entry">New Entry</button>
            </td>
          </tr>
        </tbody>

        <tfoot>
          <tr>
            <td colspan="5" class="summary">
              <strong>Total:</strong>
              <span class="total">$0.00</span>
            </td>
          </tr>
        </tfoot>
      </table>
    `;
  }

  static entryHtml() {
    return `
      <tr>
        <td>
          <input class="input input-date" type="date">
        </td>
        <td>
          <input class="input input-description" type="text" placeholder="Add a Description">
        </td>
        <td>
          <select class="input input-type">
            <option>Food</option>
            <option>Lodging</option>
            <option>Shopping</option>
            <option>Entertainment</option>
            <option>Misc</option>
          </select>
        </td>
        <td>
          <input type="number" step="0.01" class="input input-amount" placeholder="Amount in USD">
        </td>
        <td>
          <button type="button" class="delete-entry">&#10005;</button>
        </td>
      </tr>
    `;
  }

  load() {
    const entries = JSON.parse(localStorage.getItem("budget-tracker-entries-dev") || "[]");
    for (const entry of entries) {
      this.addEntry(entry);
    }
    // ensure summary is correct after load
    this.updateSummary();
  }

  updateSummary() {
    const total = this.getEntryRows().reduce((total, row) => {
      const raw = row.querySelector(".input-amount").value;
      const amount = parseFloat(raw) || 0;
      return total + amount;
    }, 0);

    const totalFormatted = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(total);

    this.root.querySelector(".total").textContent = totalFormatted;
  }

  save() {
    const data = this.getEntryRows().map(row => {
      return {
        date: row.querySelector(".input-date").value,
        description: row.querySelector(".input-description").value,
        type: row.querySelector(".input-type").value,
        amount: parseFloat(row.querySelector(".input-amount").value) || 0,
      };
    });

    localStorage.setItem("budget-tracker-entries-dev", JSON.stringify(data));
    this.updateSummary();
  }

  addEntry(entry = {}) {
    this.root.querySelector(".entries").insertAdjacentHTML("beforeend", BudgetTracker.entryHtml());

    const row = this.root.querySelector(".entries tr:last-of-type");

    row.querySelector(".input-date").value = entry.date || new Date().toISOString().replace(/T.*/, "");
    row.querySelector(".input-description").value = entry.description || "";
    row.querySelector(".input-type").value = entry.type || "Misc";
    row.querySelector(".input-amount").value = entry.amount != null ? entry.amount : 0;

    row.querySelector(".delete-entry").addEventListener("click", e => {
      this.onDeleteEntryBtnClick(e);
    });

    row.querySelectorAll(".input").forEach(input => {
      input.addEventListener("change", () => this.save());
      // also update on input so user sees running total while typing (optional):
      if (input.classList.contains("input-amount")) {
        input.addEventListener("input", () => this.updateSummary());
      }
    });

    // update/save after adding the new row
    this.save();
  }

  getEntryRows() {
    return Array.from(this.root.querySelectorAll(".entries tr"));
  }

  onNewEntryBtnClick() {
    this.addEntry();
  }

  onDeleteEntryBtnClick(e) {
    e.target.closest("tr").remove();
    this.save();
  }
}
