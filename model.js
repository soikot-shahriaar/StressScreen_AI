// The two-stage screening model, run in the browser.
// model_two_stage.json comes from 10_Final_System/Final_Hierarchical_System.ipynb.
//   Stage 1: Balanced Bagging of 10 RBF SVMs (Mutual Information features): Normal or At risk
//   Stage 2: Random Forest of 100 trees (Mutual Information features): Mild to Severe or Extreme Severe
// Every step copies scikit-learn, so the predictions are the same as in the notebook.
(function (root) {
  'use strict';

  function slug(s) { return s.replace(/[^A-Za-z0-9]/g, ' ').trim().split(/\s+/).join('_'); }

  // One student's answers -> the 23 numbers of the training data (NaN = blank, filled by the model's median)
  function encode(M, a) {
    var E = M.encoding, row = {};
    var age = Number(a.Age);
    row.Age = (a.Age !== '' && a.Age != null && Number.isFinite(age) && age >= 17 && age <= 35) ? age : NaN;
    Object.keys(E.ordered).forEach(function (col) {
      var i = E.ordered[col].indexOf(a[col]);
      row[col] = i === -1 ? NaN : i;            // "Prefer not to say" gender and "Not sure" income stay blank
    });
    row.Income_Unknown = a.Income === E.income_unknown_answer ? 1 : 0;
    Object.keys(E.one_hot).forEach(function (col) {
      E.one_hot[col].forEach(function (opt) { row[col + '_' + slug(opt)] = a[col] === opt ? 1 : 0; });
    });
    return M.stage1.features_in.map(function (f) {
      if (!(f in row)) throw new Error('Missing feature ' + f);
      return row[f];
    });
  }

  // Fill blanks with the training median, scale to 0-1, keep the selected features
  function prepare(S, x) {
    return S.selected.map(function (j) {
      var v = Number.isNaN(x[j]) ? S.impute_median[j] : x[j];
      var r = S.scale_range[j] === 0 ? 1 : S.scale_range[j];
      return (v - S.scale_min[j]) / r;
    });
  }

  // Stage 1: each SVM votes; At risk if more than half of them vote At risk
  function stage1(M, x) {
    var S = M.stage1, z = prepare(S, x), votes = 0, decision = 0;
    S.svms.forEach(function (m) {
      var zm = m.features.map(function (j) { return z[j]; });
      var d = m.intercept;
      for (var k = 0; k < m.support_vectors.length; k++) {
        var sv = m.support_vectors[k], d2 = 0;
        for (var t = 0; t < sv.length; t++) { var diff = zm[t] - sv[t]; d2 += diff * diff; }
        d += m.dual_coef[k] * Math.exp(-m.gamma * d2);
      }
      var atRisk = m.classes[1] === 1 ? d > 0 : d <= 0;
      votes += atRisk ? 1 : 0;
      decision += m.classes[1] === 1 ? d : -d;
    });
    var share = votes / S.svms.length;
    return { atRisk: share > 0.5, share: share, decision: decision / S.svms.length };
  }

  // Stage 2: average of the 100 trees; Extreme Severe if the average is above 0.5
  function stage2(M, x) {
    var S = M.stage2, z = prepare(S, x).map(Math.fround), sum = 0;   // trees compare float32 inputs
    S.trees.forEach(function (t) {
      var n = 0;
      while (t.left[n] !== -1) n = z[t.feature[n]] <= t.threshold[n] ? t.left[n] : t.right[n];
      sum += t.p1[n];
    });
    var p = sum / S.trees.length;
    return { extreme: p > 0.5, probability: p };
  }

  // Full system: Normal / At risk (Mild to Severe) / High risk (Extreme Severe)
  function screen(M, answers) {
    var x = encode(M, answers), s1 = stage1(M, x), s2 = null, tier = 'Normal';
    if (s1.atRisk) { s2 = stage2(M, x); tier = s2.extreme ? 'High risk' : 'At risk'; }
    return { tier: tier, stage1: s1, stage2: s2 };
  }

  var api = { encode: encode, stage1: stage1, stage2: stage2, screen: screen };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.StressModel = api;
})(this);
