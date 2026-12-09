# MediPredict AI

## Live site and project report

- [Open the live Vercel website](https://medipredict-ai-tau.vercel.app/)
- [Download the Word project report](./docs/Project-Documentation.docx?raw=true)

Educational model-literacy lab using fictional records to compare thresholds, false alerts, missed cases, and classifier metrics.

[Open the GitHub Pages preview](https://technovalabsx.github.io/MediPredict-AI/)

## Modules and functionality

- **Fictional records:** Fixed examples with simulated reference labels and invented model scores.
- **Threshold lab:** Compare threshold settings across sample scenarios and filter disagreement or errors.
- **Metrics and export:** Show precision, recall, accuracy, and counts; export a comparison CSV.

## Stack and tools

- HTML5 (page structure), CSS3 (responsive design), and vanilla JavaScript (behavior).
- Browser DOM, native progress bars, and Blob-based CSV export.
- GitHub for source control and GitHub Pages for this preview. No package installation or build is needed for the main frontend.

## Source files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and accessible controls |
| `style.css` | Layout, component styles, and responsive rules |
| `script.js` | Input handling, user interface logic, and feature modules |

## Functions and classes

| Key function | Responsibility |
| --- | --- |
| `evaluate()` | Counts simulated true and false positives and negatives. |
| `scores()` | Computes metrics and handles absent denominators. |
| `currentScenario()` | Selects the fictional record subset. |
| `filteredComparison()` | Limits the list to selected comparison outcomes. |
| `compareLab()` | Renders both threshold summaries. |

**CSS classes:** `.modelcard`. **JavaScript:** the main app uses functions and browser events, not custom JavaScript classes.

<details>
<summary>Named functions in script.js</summary>

`evaluate()`, `draw()`, `scores()`, `filteredComparison()`, `currentScenario()`, `labelPct()`, `compareLab()`

</details>

## Flow diagram

```mermaid
flowchart TD
    A["Choose fictional dataset"] --> B
    B["Set two thresholds"] --> C
    C["Compare simulated outcomes"] --> D
    D["Plot metrics and filter records"] --> E
    E["Export fictional results"]
```

## Run locally

1. Clone this repository or use **Code → Download ZIP** and extract it.
2. Open the folder in VS Code. Serve it with a local static server (for example, VS Code Live Server or Python's built-in server if Python is installed).
3. Open the local address in a modern browser; no API key is required for the main frontend.

```bash
git clone https://github.com/TechNovaLabsX/MediPredict-AI.git
cd MediPredict-AI
python3 -m http.server 8000
```

For the Python command, open `http://localhost:8000`. Python serves the files only; it is not an application backend.

## How to use

1. Choose a fictional example and first threshold.
2. Choose a second threshold and dataset, then compare the metrics and filter the records.
3. Download the fictional comparison if needed.

## Scope and data notes

Educational only. No personal symptom input, medical advice, diagnosis, trained clinical prediction, or real patient data.

## Example experiment

Select **Load a fictional threshold example**. With thresholds **60** and **80** and the disagreement filter, two invented records appear: A-03 (76) and A-04 (62). Both are flagged at 60 but not at 80. Across all eight records the threshold-60 precision/recall/accuracy are 75%/75%/75%; threshold-80 values are 50%/25%/50%. The CSV contains the two displayed fictional rows. These outputs describe a fixed classroom example, not medical performance.

Run the offline synthetic checks with `node --test tests/fixtures.test.cjs`.

Developed by Mr E HEMANATHAN
