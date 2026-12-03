(function () {
  'use strict';
  var CFG = window.SITE_CONFIG || {};
  var REASON_MIN = 0.10, REASON_MEDIUM = 0.25, REASON_STRONG = 0.50;   // Stage 1 decision units: about the 25th, 50th and 85th percentile of answer effects in the survey

  // value = the exact answer the model was trained on; en / bn = what the student sees
  var PARTS = [
    { title: 'Part 1 · About you', bn: 'আপনার সম্পর্কে', qs: [
      { key: 'UniType', en: 'University type', bn: 'বিশ্ববিদ্যালয়ের ধরন', opts: [
        ['Private', 'Private', 'বেসরকারি'], ['Public', 'Public', 'সরকারি']] },
      { key: 'Faculty', en: 'Faculty / area of study', bn: 'অনুষদ / অধ্যয়নের বিষয়', opts: [
        ['Science & Engineering', 'Science & Engineering', 'বিজ্ঞান ও প্রকৌশল'],
        ['Business & Commerce', 'Business & Commerce', 'ব্যবসা ও বাণিজ্য'],
        ['Arts & Social Sciences', 'Arts & Social Sciences', 'কলা ও সামাজিক বিজ্ঞান'],
        ['Medical & Health', 'Medical & Health', 'চিকিৎসা ও স্বাস্থ্য'],
        ['Agriculture & Allied', 'Agriculture & Allied', 'কৃষি ও সংশ্লিষ্ট']] },
      { key: 'Year', en: 'Current year of study', bn: 'অধ্যয়নের বর্তমান বর্ষ', opts: [
        ['1st Year', '1st Year', '১ম বর্ষ'], ['2nd Year', '2nd Year', '২য় বর্ষ'], ['3rd Year', '3rd Year', '৩য় বর্ষ'],
        ['Final Year', 'Final Year', 'শেষ বর্ষ'], ['Masters', 'Masters', 'স্নাতকোত্তর / মাস্টার্স']] },
      { key: 'Age', en: 'Age', bn: 'বয়স', age: true },
      { key: 'Gender', en: 'Gender', bn: 'লিঙ্গ', opts: [
        ['Male', 'Male', 'পুরুষ'], ['Female', 'Female', 'নারী']] }
    ] },
    { title: 'Part 2 · Money and study pressure', bn: 'আর্থিক ও একাডেমিক চাপ', qs: [
      { key: 'Income', en: 'Monthly family income range', bn: 'পারিবারিক মাসিক আয়ের আনুমানিক সীমা', opts: [
        ['Below 20,000 BDT', 'Below 20,000 BDT', '২০,০০০ টাকার নিচে'],
        ['20,000 BDT - 50,000 BDT', '20,000 – 50,000 BDT', '২০,০০০ - ৫০,০০০ টাকা'],
        ['50,000 BDT - 100,000 BDT', '50,000 – 100,000 BDT', '৫০,০০০ - ১,০০,০০০ টাকা'],
        ['Above 100,000 BDT', 'Above 100,000 BDT', '১,০০,০০০ টাকার উপরে'],
        ['Not sure / Prefer not to say', 'Not sure / Prefer not to say', 'নিশ্চিত নই / বলতে ইচ্ছুক নই']] },
      { key: 'Funding', en: 'What is your primary source of educational funding?', bn: 'আপনার শিক্ষাগত খরচের প্রধান উৎস কী?', opts: [
        ['Parents / Family', 'Parents / Family', 'পিতা-মাতা / পরিবার'],
        ['Parents / Family + Scholarship / Waiver', 'Parents / Family + Scholarship / Waiver', 'পিতা-মাতা / পরিবার + স্কলারশিপ / ওয়েভার'],
        ['Self-funded', 'Self-funded', 'নিজস্ব অর্থায়ন'],
        ['Self-funded + Scholarship / Waiver', 'Self-funded + Scholarship / Waiver', 'নিজস্ব অর্থায়ন + স্কলারশিপ / ওয়েভার'],
        ['Fully Funded Scholarship / Waiver', 'Fully funded scholarship / waiver', 'সম্পূর্ণ স্কলারশিপ / ওয়েভার']] },
      { key: 'TuitionFee', en: 'What is your estimated tuition and academic fee per semester?', bn: 'প্রতি সেমিস্টারে আপনার আনুমানিক টিউশন এবং আনুষঙ্গিক ফি কত?', opts: [
        ['Below 10,000 BDT', 'Below 10,000 BDT', '১০,০০০ টাকার নিচে'],
        ['10,000 BDT - 30,000 BDT', '10,000 – 30,000 BDT', '১০,০০০ - ৩০,০০০ টাকা'],
        ['30,000 BDT - 60,000 BDT', '30,000 – 60,000 BDT', '৩০,০০০ - ৬০,০০০ টাকা'],
        ['60,000 BDT - 100,000 BDT', '60,000 – 100,000 BDT', '৬০,০০০ - ১,০০,০০০ টাকা'],
        ['Above 100,000 BDT', 'Above 100,000 BDT', '১,০০,০০০ টাকার উপরে']] },
      { key: 'LivingExp', en: 'What are your estimated average monthly living expenses (including rent, food, transport and personal costs)?', bn: 'আপনার আনুমানিক গড় মাসিক জীবনযাপনের ব্যয় কত (বাসা ভাড়া, খাবার, যাতায়াত এবং ব্যক্তিগত খরচ সহ)?', opts: [
        ['Below 5,000 BDT', 'Below 5,000 BDT', '৫,০০০ টাকার নিচে'],
        ['5,000 BDT - 10,000 BDT', '5,000 – 10,000 BDT', '৫,০০০ - ১০,০০০ টাকা'],
        ['10,000 BDT - 15,000 BDT', '10,000 – 15,000 BDT', '১০,০০০ - ১৫,০০০ টাকা'],
        ['15,000 BDT - 20,000 BDT', '15,000 – 20,000 BDT', '১৫,০০০ - ২০,০০০ টাকা'],
        ['Above 20,000 BDT', 'Above 20,000 BDT', '২০,০০০ টাকার উপরে']] },
      { key: 'PartTime', en: 'Do you do part-time work or tutoring to cover your educational or living expenses?', bn: 'আপনার শিক্ষা বা জীবনযাপনের ব্যয় মেটাতে আপনি কি খণ্ডকালীন কাজ বা টিউশনি করেন?', opts: [
        ['Yes', 'Yes', 'হ্যাঁ'], ['No', 'No', 'না']] },
      { key: 'FeeWorry', en: 'How often do you worry about paying your semester/tuition fees on time?', bn: 'সময়মতো সেমিস্টার/টিউশন ফি প্রদান নিয়ে আপনি কত ঘন ঘন দুশ্চিন্তা করেন?', opts: [
        ['Never', 'Never', 'কখনো নয়'], ['Rarely', 'Rarely', 'কদাচিৎ'], ['Often', 'Often', 'প্রায়শই'], ['Always', 'Always', 'সর্বদা']] },
      { key: 'LivingWorry', en: 'How often do you worry about managing daily living expenses (food, transport, rent)?', bn: 'দৈনন্দিন জীবনযাপনের ব্যয় (খাবার, যাতায়াত, বাসা ভাড়া) পরিচালনা নিয়ে আপনি কত ঘন ঘন দুশ্চিন্তা করেন?', opts: [
        ['Never', 'Never', 'কখনো নয়'], ['Rarely', 'Rarely', 'কদাচিৎ'], ['Often', 'Often', 'প্রায়শই'], ['Always', 'Always', 'সর্বদা']] },
      { key: 'CGPAPressure', en: 'How much pressure do you feel to maintain a high CGPA for scholarships, academic standing or family expectations?', bn: 'স্কলারশিপ, একাডেমিক অবস্থান বা পরিবারের প্রত্যাশা পূরণের জন্য উচ্চ সিজিপিএ (CGPA) ধরে রাখতে আপনি কতটা চাপ অনুভব করেন?', opts: [
        ['No Pressure', 'No pressure', 'কোনো চাপ নেই'], ['Slight Pressure', 'Slight pressure', 'সামান্য চাপ'],
        ['Modarate Pressure', 'Moderate pressure', 'মাঝারি চাপ'], ['Severe Pressure', 'Severe pressure', 'তীব্র চাপ']] },
      { key: 'CareerConcern', en: 'How concerned are you about career uncertainty, session jams and job placement after graduation?', bn: 'স্নাতক শেষ হওয়ার পর ক্যারিয়ার নিয়ে অনিশ্চয়তা, সেশন জট এবং চাকরি পাওয়া নিয়ে আপনি কতটা উদ্বিগ্ন?', opts: [
        ['Not Concerned', 'Not concerned', 'উদ্বিগ্ন নই'], ['Slightly Concerned', 'Slightly concerned', 'সামান্য উদ্বিগ্ন'],
        ['Moderately Concerned', 'Moderately concerned', 'মাঝারি উদ্বিগ্ন'], ['Highly Concerned', 'Highly concerned', 'অত্যন্ত উদ্বিগ্ন']] }
    ] }
  ];

  var SCALE = [
    ['Did not apply to me at all', 'আমার ক্ষেত্রে একেবারেই প্রযোজ্য নয়'],
    ['Applied to me to some degree, or some of the time', 'কিছু মাত্রায় বা কিছু সময়ের জন্য প্রযোজ্য'],
    ['Applied to me to a considerable degree, or a good part of time', 'যথেষ্ট মাত্রায় বা বেশ অনেকটা সময় ধরে প্রযোজ্য'],
    ['Applied to me very much, or most of the time', 'খুব বেশি বা বেশিরভাগ সময় ধরে প্রযোজ্য']
  ];

  var DASS = [
    ["I found it hard to wind down.", "সহজে শান্ত হওয়া বা কাজের পর রিল্যাক্স করা আমার জন্য কঠিন ছিল।"],
    ["I was aware of dryness of my mouth.", "আমার মনে হতো আমার মুখ শুকিয়ে আসছে।"],
    ["I couldn't seem to experience any positive feeling at all.", "আমার ভেতরে কোনো ভালো বা ইতিবাচক অনুভূতি কাজ করতো না।"],
    ["I experienced breathing difficulty (e.g., excessively rapid breathing, breathlessness in the absence of physical exertion).", "কোনো ভারী কাজ বা ব্যায়াম ছাড়াই আমার শ্বাস নিতে কষ্ট হতো বা দম ফুরিয়ে আসতো।"],
    ["I found it difficult to work up the initiative to do things.", "কোনো কাজ নিজ থেকে শুরু করার তাগিদ বা এনার্জি পেতাম না।"],
    ["I tended to over-react to situations.", "আমি ছোটখাটো বিষয়েও অতিরিক্ত প্রতিক্রিয়া (over-react) করে ফেলতাম।"],
    ["I experienced trembling (e.g., in the hands).", "আমি শরীরে বা হাতে কাঁপুনি অনুভব করতাম।"],
    ["I felt that I was using a lot of nervous energy.", "আমার মনে হতো আমি অযথাই অনেক বেশি নার্ভাস বা অস্থির হয়ে পড়ছি।"],
    ["I was worried about situations in which I might panic and make a fool of myself.", "আমি এমন পরিস্থিতি নিয়ে ভয়ে থাকতাম, যেখানে আমি ঘাবড়ে গিয়ে সবার সামনে বোকা বনে যেতে পারি।"],
    ["I felt that I had nothing to look forward to.", "আমার মনে হতো আমার ভবিষ্যৎ অন্ধকার বা সামনে ভালো কিছু হওয়ার নেই।"],
    ["I found myself getting agitated.", "আমি খুব সহজেই রেগে যেতাম বা অস্থির হয়ে পড়তাম।"],
    ["I found it difficult to relax.", "মনকে শান্ত করা বা রিল্যাক্স করা আমার জন্য কঠিন ছিল।"],
    ["I felt down-hearted and blue.", "আমার মন খুব খারাপ থাকতো এবং নিজেকে খুব হতাশ লাগতো।"],
    ["I was intolerant of anything that kept me from getting on with what I was doing.", "আমার কাজে কেউ বাধা দিলে বা দেরি করিয়ে দিলে আমি একদমই সহ্য করতে পারতাম না।"],
    ["I felt I was close to panic.", "আমার মনে হতো আমি এখনই প্রচণ্ড ঘাবড়ে যাবো বা প্যানিক (panic) করবো।"],
    ["I was unable to become enthusiastic about anything.", "কোনো কিছুতেই আমার কোনো উৎসাহ বা আগ্রহ কাজ করতো না।"],
    ["I felt I wasn't worth much as a person.", "আমার মনে হতো মানুষ হিসেবে আমার কোনো মূল্য নেই।"],
    ["I felt that I was rather touchy.", "আমি খুব সহজেই কথায় কথায় কষ্ট পেতাম বা রেগে যেতাম।"],
    ["I was aware of the action of my heart in the absence of physical exertion (e.g., sense of heart rate increase, heart missing a beat).", "কোনো কারণ ছাড়াই হঠাৎ করে আমার বুক ধড়ফড় করতো বা হার্টবিট বেড়ে যেতো।"],
    ["I felt scared without any good reason.", "কোনো কারণ ছাড়াই আমার ভেতরে খুব ভয় কাজ করতো।"],
    ["I felt that life was meaningless.", "আমার কাছে মনে হতো বেঁচে থাকার বা জীবনের কোনো অর্থ নেই।"]
  ];

  var LEVEL_COLOURS = ['#2F9E6B', '#E0A800', '#E08A00', '#C0392B', '#8E1B12'];
  var state = { stage1: null, risk: null, dass: null };
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function el(tag, attrs, children) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'class') e.className = attrs[k];
      else if (k === 'text') e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c != null) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }

  // ---------- the model (runs in the browser, see model.js) ----------
  var MODEL = null;
  var modelReady = fetch('model_two_stage.json').then(function (r) {
    if (!r.ok) throw new Error('model_two_stage.json not found'); return r.json();
  }).then(function (m) { MODEL = m; return m; });

  // The most common answer in the survey, used to explain a result
  var REFERENCE = { UniType: 'Private', Faculty: 'Science & Engineering', Year: '2nd Year', Income: '20,000 BDT - 50,000 BDT',
    Funding: 'Parents / Family + Scholarship / Waiver', TuitionFee: '30,000 BDT - 60,000 BDT', LivingExp: '10,000 BDT - 15,000 BDT',
    PartTime: 'No', FeeWorry: 'Rarely', LivingWorry: 'Rarely', CGPAPressure: 'Slight Pressure', CareerConcern: 'Slightly Concerned' };
  var QNAMES = { UniType: 'University type', Faculty: 'Faculty', Year: 'Year of study', Income: 'Family income', Funding: 'Funding source',
    TuitionFee: 'Tuition fee', LivingExp: 'Living expenses', PartTime: 'Part-time work', FeeWorry: 'Worry about fees',
    LivingWorry: 'Worry about living costs', CGPAPressure: 'CGPA pressure', CareerConcern: 'Career concern' };

  // How much the Stage 1 score (mean SVM decision value) drops if one answer is changed to the most common answer.
  // Age and gender are left out.
  function stage1Decision(a) { return StressModel.stage1(MODEL, StressModel.encode(MODEL, a)).decision; }
  function reasonsFor(a) {
    var base = stage1Decision(a), out = [];
    Object.keys(REFERENCE).forEach(function (q) {
      if (a[q] === REFERENCE[q]) return;
      var changed = {}; Object.keys(a).forEach(function (k) { changed[k] = a[k]; }); changed[q] = REFERENCE[q];
      var effect = base - stage1Decision(changed);
      if (effect >= REASON_MIN) out.push({ question: QNAMES[q], key: q, answer: a[q], effect: effect,
        strength: effect >= REASON_STRONG ? 'Strong' : effect >= REASON_MEDIUM ? 'Medium' : 'Small' });
    });
    return out.sort(function (x, y) { return y.effect - x.effect; }).slice(0, 3);
  }

  // DASS-21: sum of 7 items x 2, official cut-offs
  var DASS_ITEMS = { stress: [1, 6, 8, 11, 12, 14, 18], anxiety: [2, 4, 7, 9, 15, 19, 20], depression: [3, 5, 10, 13, 16, 17, 21] };
  var DASS_CUTS = { stress: [14, 18, 25, 33], anxiety: [7, 9, 14, 19], depression: [9, 13, 20, 27] };
  var LEVELS = ['Normal', 'Mild', 'Moderate', 'Severe', 'Extremely severe'];
  function dassResult(ans) {
    var res = {};
    Object.keys(DASS_ITEMS).forEach(function (s) {
      var score = 2 * DASS_ITEMS[s].reduce(function (t, i) { return t + ans[i - 1]; }, 0);
      var lvl = 4; for (var i = 0; i < 4; i++) if (score <= DASS_CUTS[s][i]) { lvl = i; break; }
      res[s] = { score: score, level: LEVELS[lvl], level_index: lvl };
    });
    return res;
  }

  // ---------- config into the page ----------
  function applyConfig() {
    if (CFG.siteName) document.title = CFG.siteName;
    $$('[data-site-name]').forEach(function (n) { n.textContent = CFG.siteName || n.textContent; });
    $$('[data-university]').forEach(function (n) { n.textContent = CFG.university || n.textContent; });
    $$('[data-emergency-number]').forEach(function (n) { n.textContent = (CFG.emergency || {}).number || '999'; });
  }

  // ---------- progress steps ----------
  function buildSteps() {
    var names = ['Screening questions', 'Screening result', 'DASS-21 test', 'Your result'];
    $$('.steps').forEach(function (ol) {
      var cur = Number(ol.getAttribute('data-step'));
      names.forEach(function (n, i) {
        var li = el('li', { class: i + 1 < cur ? 'done' : i + 1 === cur ? 'current' : '' },
          [el('span', { class: 'dot', text: String(i + 1) }), el('span', { text: n })]);
        if (i + 1 === cur) li.setAttribute('aria-current', 'step');
        ol.appendChild(li);
      });
    });
  }

  // ---------- stage 1 form ----------
  var QKEYS = [];
  function buildQuestions() {
    var form = $('#q-form'); var n = 0;
    PARTS.forEach(function (part) {
      var fs = el('fieldset', {}, [el('legend', {}, [part.title + ' ', el('span', { text: '(' + part.bn + ')' })])]);
      part.qs.forEach(function (q) {
        n += 1; QKEYS.push(q.key);
        var card = el('div', { class: 'q-card', id: 'q-' + q.key });
        var labelId = 'ql-' + q.key;
        card.appendChild(el('div', { class: 'q-head' }, [
          el('span', { class: 'q-num', text: n + '.' }),
          el('div', { id: labelId }, [el('span', { class: 'q-text', text: q.en }), el('span', { class: 'q-bn', text: '(' + q.bn + ')' })])
        ]));
        if (q.age) {
          var inp = el('input', { type: 'number', inputmode: 'numeric', min: '16', max: '40', name: 'Age', id: 'age', 'aria-labelledby': labelId });
          card.appendChild(el('label', { class: 'age-input', for: 'age' }, [el('span', { text: 'Your age in years' }), inp]));
        } else {
          var group = el('div', { class: 'opts', role: 'radiogroup', 'aria-labelledby': labelId });
          q.opts.forEach(function (o) {
            group.appendChild(el('label', { class: 'opt' }, [
              el('input', { type: 'radio', name: q.key, value: o[0] }),
              el('span', { class: 'opt-label' }, [el('b', { text: o[1] }), el('span', { text: '(' + o[2] + ')' })])
            ]));
          });
          card.appendChild(group);
        }
        card.appendChild(el('p', { class: 'q-error', text: 'Please answer this question.', hidden: '' }));
        fs.appendChild(card);
      });
      form.appendChild(fs);
    });
    form.addEventListener('input', updateQProgress);
    form.addEventListener('change', updateQProgress);
  }

  function readStage1() {
    var form = $('#q-form'); var out = {}; var missing = [];
    QKEYS.forEach(function (k) {
      if (k === 'Age') {
        var v = $('#age').value.trim(); var num = Number(v);
        if (v === '' || !Number.isInteger(num) || num < 16 || num > 40) missing.push(k); else out.Age = num;
      } else {
        var c = form.querySelector('input[name="' + k + '"]:checked');
        if (c) out[k] = c.value; else missing.push(k);
      }
    });
    return { answers: out, missing: missing };
  }

  function updateQProgress() {
    var r = readStage1(); var done = QKEYS.length - r.missing.length;
    $('#q-progress').style.width = (done / QKEYS.length * 100) + '%';
    $('#q-count').textContent = done + ' of ' + QKEYS.length + ' answered';
    QKEYS.forEach(function (k) { if (r.missing.indexOf(k) === -1) markQ('#q-' + k, false); });
  }

  function markQ(sel, bad) {
    var card = $(sel); if (!card) return;
    card.classList.toggle('invalid', bad);
    var err = card.querySelector('.q-error'); if (err) err.hidden = !bad;
  }

  function submitStage1() {
    var r = readStage1(); var err = $('#q-error');
    r.missing.forEach(function (k) { markQ('#q-' + k, true); });
    if (r.missing.length) {
      err.textContent = 'Please answer all 14 questions. ' + r.missing.length + ' still need an answer' +
        (r.missing.indexOf('Age') !== -1 ? ' (age must be a whole number from 16 to 40)' : '') + '.';
      err.hidden = false; $('#q-' + r.missing[0]).scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    err.hidden = true;
    var btn = $('#q-submit'); btn.disabled = true; btn.textContent = 'Screening…';
    modelReady
      .then(function () {
        var res = StressModel.screen(MODEL, r.answers);
        state.stage1 = r.answers;
        state.risk = { tier: res.tier, model: res, reasons: reasonsFor(r.answers) };
        renderRisk(); go('risk'); openPopup(state.risk.tier);
      })
      .catch(function () { err.textContent = 'The model could not be loaded. Please check your connection and reload the page.'; err.hidden = false; })
      .finally(function () { btn.disabled = false; btn.textContent = 'See my screening result'; });
  }

  // ---------- screening result ----------
  function displayAnswer(key, value) {
    if (key === 'Age') return String(value);
    for (var p = 0; p < PARTS.length; p++) for (var q = 0; q < PARTS[p].qs.length; q++) {
      var qq = PARTS[p].qs[q]; if (qq.key !== key) continue;
      for (var o = 0; o < qq.opts.length; o++) if (qq.opts[o][0] === value) return qq.opts[o][1];
    }
    return value;
  }

  function renderRisk() {
    var d = state.risk; var tier = d.tier;
    var copy = {
      'Normal': ['Your answers do not suggest high stress',
        'Your answers look like students in our study whose stress was in the normal range. This is a screening from 14 answers, not a diagnosis. You can still take the DASS-21 test if you like.',
        'Want to know more? Take the DASS-21 test', 'Take DASS-21 (optional)'],
      'At risk': ['You may be at risk of stress',
        'Your answers look similar to students in our study whose stress was mild to severe. This is a screening from 14 answers, not a diagnosis. The DASS-21 test will show your actual level.',
        'Next: take the DASS-21 test', 'Start DASS-21'],
      'High risk': ['You may be under high stress',
        'Your answers look similar to students in our study whose stress was extremely severe. This is a screening from 14 answers, not a diagnosis. Please take the DASS-21 test to see your actual level.',
        'Next: take the DASS-21 test', 'Start DASS-21']
    }[tier];
    $('#risk-title').textContent = copy[0];
    $('#risk-text').textContent = copy[1];
    $('#cta-title').textContent = copy[2];
    $('#cta-btn').textContent = copy[3];
    var badge = $('#risk-badge'); badge.className = 'badge ' + tier.replace(' ', '-'); badge.textContent = tier;
    $$('.tier-bar .seg').forEach(function (s) { s.classList.toggle('on', s.getAttribute('data-seg') === tier); });
    $$('.tier-labels span').forEach(function (s) { s.classList.toggle('on', s.getAttribute('data-tier') === tier); });
    var box = $('#reasons'); box.innerHTML = '';
    var widths = { Strong: 96, Medium: 64, Small: 36 };
    d.reasons.forEach(function (r) {
      box.appendChild(el('div', { class: 'reason' }, [
        el('span', {}, [el('strong', { text: r.question }), ': ' + displayAnswer(r.key, r.answer)]),
        el('span', { class: 'reason-strength' }, [el('span', { class: 'reason-bar', style: 'width:' + widths[r.strength] + 'px', 'aria-hidden': 'true' }), r.strength])
      ]));
    });
    $('#reasons-box').hidden = d.reasons.length === 0;
  }

  // ---------- popup after the screening ----------
  var POPUP = {
    'Normal': { icon: '🌿', title: 'Good news! Your screening looks normal', bn: 'সুখবর! আপনার স্ক্রিনিং ফলাফল স্বাভাবিক',
      text: 'Your answers do not suggest a risk of stress. Keep looking after yourself, and best of luck with your studies! If you like, you can still take the DASS-21 test.',
      textBn: 'আপনার উত্তরে স্ট্রেসের ঝুঁকি দেখা যায়নি। নিজের যত্ন নিন, পড়াশোনার জন্য শুভকামনা! চাইলে আপনি DASS-21 টেস্টটিও দিতে পারেন।',
      go: 'Take DASS-21 (optional)', close: 'No thanks' },
    'At risk': { icon: '⚠️', title: 'Your screening suggests you may be at risk of stress', bn: 'আপনার স্ক্রিনিং অনুযায়ী আপনি স্ট্রেসের ঝুঁকিতে থাকতে পারেন',
      text: 'This is not a diagnosis. Please take the DASS-21 test to find out your actual stress level.',
      textBn: 'এটি কোনো রোগনির্ণয় নয়। আপনার প্রকৃত স্ট্রেসের মাত্রা জানতে অনুগ্রহ করে DASS-21 টেস্টটি দিন।',
      go: 'Take DASS-21 now', close: 'See my screening result first' },
    'High risk': { icon: '❗', title: 'Your screening suggests a high risk of stress', bn: 'আপনার স্ক্রিনিং অনুযায়ী আপনি উচ্চ স্ট্রেসের ঝুঁকিতে থাকতে পারেন',
      text: 'This is not a diagnosis, but please take the DASS-21 test now to find out your actual stress level. You do not have to face this alone: support contacts are shown after the test.',
      textBn: 'এটি কোনো রোগনির্ণয় নয়, তবে আপনার প্রকৃত স্ট্রেসের মাত্রা জানতে অনুগ্রহ করে এখনই DASS-21 টেস্টটি দিন। আপনি একা নন: টেস্টের পরে সহায়তার যোগাযোগ দেখানো হবে।',
      go: 'Take DASS-21 now', close: 'See my screening result first', safety: true }
  };
  function openPopup(tier) {
    var p = POPUP[tier], dlg = $('#popup');
    dlg.className = 'popup ' + tier.replace(' ', '-');
    $('#popup-icon').textContent = p.icon;
    $('#popup-title').textContent = p.title; $('#popup-title-bn').textContent = '(' + p.bn + ')';
    $('#popup-text').textContent = p.text; $('#popup-text-bn').textContent = '(' + p.textBn + ')';
    $('#popup-go').textContent = p.go; $('#popup-close').textContent = p.close;
    var safe = $('#popup-safety'); safe.hidden = !p.safety;
    safe.textContent = 'If you feel unsafe right now, call ' + ((CFG.emergency || {}).number || '999') + ' (national emergency service).';
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    var t = $('#popup-title'); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); dlg.scrollTop = 0;
  }
  function closePopup() { var dlg = $('#popup'); if (dlg.open) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); } }

  // ---------- DASS-21 ----------
  function buildDass() {
    var key = $('#scale-key');
    SCALE.forEach(function (s, v) {
      key.appendChild(el('div', { class: 'scale-item' }, [el('span', { class: 'num-badge', text: String(v) }),
        el('span', {}, [el('b', { text: s[0] }), el('span', { text: '(' + s[1] + ')' })])]));
    });
    var form = $('#d-form');
    DASS.forEach(function (item, i) {
      var n = i + 1; var tid = 'dt-' + n;
      var opts = el('div', { class: 'd-opts', role: 'radiogroup', 'aria-labelledby': tid });
      [0, 1, 2, 3].forEach(function (v) {
        opts.appendChild(el('label', { class: 'd-opt' }, [
          el('input', { type: 'radio', name: 'd' + n, value: String(v), 'aria-label': v + ': ' + SCALE[v][0] }), String(v)]));
      });
      form.appendChild(el('div', { class: 'd-card', id: 'd-' + n }, [
        el('div', { class: 'd-text', id: tid }, [el('span', { class: 'q-num', text: n + '.' }),
          el('span', {}, [el('b', { text: item[0] }), el('span', { text: '(' + item[1] + ')' })])]),
        opts]));
    });
    form.addEventListener('change', updateDProgress);
  }

  function readDass() {
    var ans = []; var missing = [];
    for (var n = 1; n <= 21; n++) {
      var c = $('#d-form input[name="d' + n + '"]:checked');
      if (c) ans.push(Number(c.value)); else { ans.push(null); missing.push(n); }
    }
    return { answers: ans, missing: missing };
  }

  function updateDProgress() {
    var r = readDass(); var done = 21 - r.missing.length;
    $('#d-progress').style.width = (done / 21 * 100) + '%';
    $('#d-count').textContent = done + ' of 21 answered';
    for (var n = 1; n <= 21; n++) if (r.missing.indexOf(n) === -1) $('#d-' + n).classList.remove('invalid');
  }

  function submitDass() {
    var r = readDass(); var err = $('#d-error');
    if (r.missing.length) {
      r.missing.forEach(function (n) { $('#d-' + n).classList.add('invalid'); });
      err.textContent = 'Please answer all 21 statements. ' + r.missing.length + ' still need an answer.';
      err.hidden = false; $('#d-' + r.missing[0]).scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    err.hidden = true;
    var btn = $('#d-submit'); btn.disabled = true; btn.textContent = 'Scoring…';
    var res = dassResult(r.answers);
    var a = r.answers;
    state.dass = { result: res, warning: res.stress.level_index >= 3,
      show_support: res.stress.level_index >= 3 || res.anxiety.level_index >= 3 || res.depression.level_index >= 3 || a[20] >= 2 || a[16] >= 2 };
    btn.disabled = false; btn.textContent = 'See my result';
    renderResult(); go('result');
  }

  // ---------- final result ----------
  function contactCard(c) {
    return el('div', { class: 'contact' }, [el('span', { class: 't', text: c.t }), el('span', { class: 'n', text: c.n }), el('span', { class: 'd', text: c.d })]);
  }

  function renderResult() {
    var d = state.dass; var r = d.result;
    var tr = CFG.trusted || {}, pr = CFG.professional || {}, em = CFG.emergency || {};
    var contacts = [
      { t: tr.title || 'Talk to someone you trust', n: tr.main || 'A friend, family member or teacher', d: tr.details || '' },
      { t: pr.title || 'See a professional', n: pr.main || 'A doctor or psychologist', d: pr.details || '' },
      { t: em.title || 'If you feel unsafe right now', n: 'Call ' + (em.number || '999'), d: em.details || '' }
    ];
    var box = $('#support-box'); box.innerHTML = '';
    var grid = el('div', { class: 'contact-grid' }, contacts.map(contactCard));
    var icon = '<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#A1271D" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M12 3l9 16H3z"></path><path d="M12 10v4"></path><path d="M12 17h.01"></path></svg>';
    var title, text;
    if (d.warning) {
      title = 'Your stress level is ' + r.stress.level.toLowerCase() + '. Please talk to someone soon.';
      text = 'You do not have to handle this alone. Talk to someone you trust today, and please see a doctor or psychologist.';
    } else if (d.show_support) {
      title = 'Some of your answers suggest you are going through a hard time.';
      text = 'Please talk to someone you trust, or see a doctor or psychologist.';
    }
    if (title) {
      box.className = 'support alert';
      var head = el('div', { class: 'support-head' }, [el('div', { class: 'stack-6' }, [el('h2', { text: title }), el('p', { text: text })])]);
      head.insertAdjacentHTML('afterbegin', icon);
      box.appendChild(head);
    } else {
      box.className = 'support soft';
      box.appendChild(el('h2', { class: 'h-small', text: 'Need someone to talk to?' }));
    }
    box.appendChild(grid);

    var cards = $('#level-cards'); cards.innerHTML = '';
    [['stress', 'Stress'], ['anxiety', 'Anxiety'], ['depression', 'Depression']].forEach(function (s) {
      var v = r[s[0]];
      var segs = el('div', { class: 'level-segs', 'aria-hidden': 'true' });
      for (var i = 0; i < 5; i++) segs.appendChild(el('span', { style: i <= v.level_index ? 'background:' + LEVEL_COLOURS[v.level_index] : '' }));
      cards.appendChild(el('div', { class: 'card level-card' }, [
        el('span', { class: 'level-name', text: s[1] }),
        el('div', { class: 'level-value' }, [el('b', { text: v.level }), el('span', { class: 'muted', text: 'score ' + v.score + ' / 42' })]),
        segs,
        el('div', { class: 'level-ends' }, [el('span', { text: 'Normal' }), el('span', { text: 'Extremely severe' })])
      ]));
    });
  }

  // ---------- navigation ----------
  var pendingScroll = null;
  function go(name) { if (location.hash !== '#' + name) location.hash = name; else show(name); }

  function show(name) {
    var screens = ['home', 'questions', 'risk', 'dass', 'result', 'about'];
    if (screens.indexOf(name) === -1) name = 'home';
    if (name === 'risk' && !state.risk) name = 'questions';
    if (name === 'result' && !state.dass) name = state.risk ? 'dass' : 'home';
    if (name !== 'risk') closePopup();
    $$('.screen').forEach(function (s) { s.hidden = s.getAttribute('data-screen') !== name; });
    $('#d-back').setAttribute('href', state.risk ? '#risk' : '#home');
    var target = name === 'about' && pendingScroll ? $(pendingScroll) : null; pendingScroll = null;
    if (target) {   // open the About page at the DASS-21 section, without the smooth scroll from the top
      document.documentElement.style.scrollBehavior = 'auto';
      target.scrollIntoView({ block: 'start' }); window.scrollBy(0, -16);
      document.documentElement.style.scrollBehavior = '';
    } else window.scrollTo(0, 0);
    if (!firstShow) { var h = $('.screen[data-screen="' + name + '"] h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
    firstShow = false;
  }
  var firstShow = true;

  function restart(e) {
    e.preventDefault();
    state = { stage1: null, risk: null, dass: null };
    $('#q-form').reset(); $('#d-form').reset(); updateQProgress(); updateDProgress();
    go('home');
  }

  // used only by automated tests
  window.__stressCheck = { ready: modelReady, screen: function (a) { return StressModel.screen(MODEL, a); }, reasons: function (a) { return reasonsFor(a); }, dassResult: dassResult };

  document.addEventListener('DOMContentLoaded', function () {
    applyConfig(); buildSteps(); buildQuestions(); buildDass();
    $('#q-submit').addEventListener('click', submitStage1);
    $('#d-submit').addEventListener('click', submitDass);
    $('#restart').addEventListener('click', restart);
    $('#popup-close').addEventListener('click', closePopup);
    $$('[data-goto-dass-info]').forEach(function (l) { l.addEventListener('click', function (e) {
      e.preventDefault(); pendingScroll = '#about-dass'; go('about');
    }); });
    $('#popup-go').addEventListener('click', function () { closePopup(); go('dass'); });
    $('#popup').addEventListener('click', function (e) { if (e.target === this) closePopup(); });   // click outside closes
    window.addEventListener('hashchange', function () { show(location.hash.slice(1)); });
    show(location.hash.slice(1) || 'home');
  });
})();
