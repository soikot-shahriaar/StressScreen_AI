---
title: StressScreen AI
emoji: 🌿
colorFrom: green
colorTo: blue
sdk: static
app_file: index.html
pinned: false
---

# StressScreen AI

A two-stage stress screening website for university students in Bangladesh, built for a Final Year Design Project at Daffodil International University.

1. **Stage 1, Normal or At risk.** The student answers 14 screening questions about study and money. A Balanced Bagging model of 10 SVMs (Mutual Information feature selection) screens whether their DASS-21 stress score is likely to be 15 or higher.
2. **Stage 2, At risk or High risk.** For students flagged in Stage 1, a Random Forest (Exp18: Random Oversampling + Mutual Information) screens whether the stress is likely to be extremely severe (score 34 or higher).
3. **DASS-21 test.** The student takes the DASS-21. Its official cut-offs give the stress, anxiety and depression levels. Severe stress or above shows a warning with support contacts.

Both models were trained on 2,002 students. In 5-fold cross-validation Stage 1 flagged 129 of the 160 at-risk students (81%) and correctly left out 1,647 of the 1,842 students with normal stress (89%).

The models run inside the visitor's browser (`model_two_stage.json`), so the site needs no server. Its predictions are identical to the scikit-learn models in `10_Final_System/Final_Hierarchical_System.ipynb` for all 2,002 survey students.

Nothing the student enters is sent or stored. This is a screening tool, not a diagnosis.

## Files

| File | What it does |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | The website pages and logic |
| `model.js` | The two-stage model (same steps as scikit-learn) |
| `model_two_stage.json` | The trained models, exported by the Colab notebook |
| `config.js` | Contact details. Edit this file to change them |
| `favicon.svg` | Site icon |
