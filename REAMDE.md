# EUSS Absence Checker 🇬🇧

## 🛡 Disclaimer

This is **not legal advice**. It implements public criteria based on UK Home Office documentation. Always consult an immigration adviser or solicitor.

---

A Node.js script to help EU Settlement Scheme (EUSS) applicants check their **continuous residence** eligibility for **settled status** based on their travel history.

It checks **both** current criteria:

- ✅ **Rolling 12-month test**: no more than **180 days** of absence in any 12-month period
- ✅ **Total absence test**: no more than **30 months** of absence in the most recent 60 months

You are eligible if you **pass either** test.

---

## ✨ Features

- 📅 Takes a full list of travel dates (past and future)
- 🧮 Calculates absences based on **Home Office rules**:
  - Departure day **counts**
  - Return day **does not**
- 📊 Prints eligibility verdict, top 5 longest absences, worst 12-month period, etc.
- 🇬🇧 Accurate for UK EUSS settled status applicants (pre-settled → settled)

---

## 🚀 Usage

1. **Clone the repo**

   ```bash
   git clone https://github.com/yourusername/euss-absence-checker.git
   cd euss-absence-checker
   ```

2. **Install dependencies**
   No dependencies needed — runs with Node.js.

3. **Add your travel history**
   Edit `mydates.js` and export your trips as an array of objects.

   ### 📅 Example `mydates.js` file:

   ```js
   exports.dates = [
     {
       start: new Date("2022-01-27"),
       end: new Date("2022-03-07"),
       description: "Trip to Australia",
     },
     {
       start: new Date("2023-04-10"),
       end: new Date("2023-04-15"),
       description: "Holiday in Spain",
     },
   ];
   ```

   💡 **Note:**

   - `start` is the **departure day** (it counts as absent)
   - `end` is the **return day** (it does **not** count)

4. **Run the script**

   ```bash
   node index.js
   ```

5. **Read the output**
   You’ll see:

   - ✅ Whether you're eligible
   - 📉 Which rule(s) you pass
   - 🧮 Total days absent
   - 📆 Worst 12-month absence period
   - 🛫 Longest absence streaks

---

## 🧠 How it works

This tool assumes:

- Your continuous residence period started on a known date (e.g. `2020-11-30`)
- You are applying for settled status exactly 5 years later (e.g. `2025-11-30`)
- You want to check your travel against **current Home Office guidance**, as updated in July 2025

---

## 📄 License

MIT — open to use, modify and share.
