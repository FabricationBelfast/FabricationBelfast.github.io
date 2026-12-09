/**
 * Stór Focal — cluiche stór focal Gaeilge.
 *
 * Ríomhtar gach rud sa bhrabhsálaí: ní sheoltar freagraí chuig freastalaí ar bith.
 * Teastaíonn window.STOR_FOCAL_CONFIG { dataUrl } roimh an script seo.
 */
(function () {
  'use strict';

  var CONFIG = window.STOR_FOCAL_CONFIG || {};
  var RATE = 0.00012; // ráta pioctha chun sampla níos fearr a fháil
  var SAMPLE_SIZE = 20;
  var MAX_ESTIMATE = 100000;

  // Meán agus diall caighdeánach an stóir focal de réir an taighde.
  var MEDIAN = 7020;
  var STD_DEV = 3338;

  var lines = [];
  var frequencies = [];
  var frequencyOf = {};
  var words = [];
  var known = [];
  var index = 0;

  var el = {
    box: document.getElementById('sf-bosca'),
    count: document.getElementById('sf-focail-fheicte'),
    question: document.getElementById('sf-ceist-fhocal'),
    yes: document.getElementById('sf-tuigim'),
    no: document.getElementById('sf-ni-thuigim'),
    calculating: document.getElementById('sf-ag-riomh'),
    result: document.getElementById('sf-toradh'),
    number: document.getElementById('sf-uimhir-thoradh'),
    percentage: document.getElementById('sf-ceatadan'),
    mask: document.getElementById('sf-masc'),
    error: document.getElementById('sf-earraid'),
    errorText: document.getElementById('sf-teachtaireacht'),
    restart: document.getElementById('sf-babhta-nua')
  };

  if (!el.box) return;

  function randomInt(max) {
    return Math.floor(Math.random() * max);
  }

  /**
   * Tóg sampla easpónantúil as an liosta minicíochtaí, ionas go dtagann
   * níos mó focal choitianta agus níos lú focal annamha.
   */
  function sample(list) {
    var picked = [];
    for (var i = 0; i < SAMPLE_SIZE; i++) {
      var position = Math.floor(-Math.log(Math.random()) / RATE);
      if (list[position] !== undefined) {
        picked.push(list[position]);
      }
    }
    while (picked.length < SAMPLE_SIZE) {
      picked.push(list[randomInt(list.length)]);
    }
    return picked;
  }

  function startRound() {
    words = sample(lines);
    known = [];
    index = 0;

    el.error.hidden = true;
    el.result.hidden = true;
    el.calculating.hidden = true;
    el.box.hidden = false;
    renderQuestion();
  }

  function renderQuestion() {
    el.count.textContent = index + 1 + '/' + SAMPLE_SIZE;
    el.question.textContent = words[index];
  }

  function answer(value) {
    if (el.box.hidden) return;
    known.push(value ? 1 : 0);
    index += 1;
    if (index >= SAMPLE_SIZE) {
      calculate();
    } else {
      renderQuestion();
    }
  }

  async function calculate() {
    el.box.hidden = true;
    el.result.hidden = true;
    el.error.hidden = true;
    el.calculating.hidden = false;

    // Lig don spionán teacht ar an scáileán roimh an ríomh.
    await new Promise(function (resolve) {
      setTimeout(resolve, 30);
    });

    if (known.indexOf(1) === -1) {
      showResult(0);
      return;
    }

    if (known.indexOf(0) === -1) {
      showError('Thuig tú gach focal sa sampla. Ní féidir meastachán a dhéanamh as freagraí comhionanna ar fad.');
      return;
    }

    try {
      showResult(estimateFromAnswers());
    } catch (err) {
      console.error('Stór Focal: theip ar an ríomh', err);
      showError('Níor éirigh leis an ríomh. Bain triail eile as.');
    }
  }

  /**
   * Meastachán uasdealraitheachta ar líon na bhfocal atá feicthe, agus as sin
   * líon na bhfocal atá ar eolas.
   */
  function estimateFromAnswers() {
    var ps = [];
    var pu = [];
    for (var i = 0; i < words.length; i++) {
      var freq = frequencyOf[words[i]];
      if (!Number.isFinite(freq)) {
        throw new Error('unknown word: ' + words[i]);
      }
      (known[i] ? ps : pu).push(freq);
    }

    var wordsSeen = maxLikelihood(ps, pu);
    var total = 0;
    for (var j = 0; j < frequencies.length; j++) {
      var p = frequencies[j];
      total += (p - 1) * (Math.pow(1 - p, wordsSeen) - 1);
    }
    return Math.max(0, Math.min(MAX_ESTIMATE, Math.round(total)));
  }

  /**
   * Uasmhéadaigh an log-dhóchúlacht i spás log10(m), idir 1 agus 10^8 focal.
   */
  function maxLikelihood(ps, pu) {
    var phi = (Math.sqrt(5) - 1) / 2;
    var lo = 0;
    var hi = 8;
    var a = hi - phi * (hi - lo);
    var b = lo + phi * (hi - lo);
    var fa = logLikelihood(a, ps, pu);
    var fb = logLikelihood(b, ps, pu);

    for (var i = 0; i < 100; i++) {
      if (fa < fb) {
        lo = a;
        a = b;
        fa = fb;
        b = lo + phi * (hi - lo);
        fb = logLikelihood(b, ps, pu);
      } else {
        hi = b;
        b = a;
        fb = fa;
        a = hi - phi * (hi - lo);
        fa = logLikelihood(a, ps, pu);
      }
    }
    return Math.pow(10, (lo + hi) / 2);
  }

  function logLikelihood(log10m, ps, pu) {
    var m = Math.pow(10, log10m);
    var total = 0;
    var i;
    for (i = 0; i < ps.length; i++) {
      var seen = -Math.expm1(m * Math.log1p(-ps[i]));
      total += Math.log(Math.max(seen, 1e-300));
    }
    for (i = 0; i < pu.length; i++) {
      total += m * Math.log1p(-pu[i]);
    }
    return total;
  }

  function showResult(estimate) {
    el.calculating.hidden = true;
    el.error.hidden = true;
    el.number.textContent = estimate.toLocaleString() + ' Focal';

    var percentile = normalPercentile((estimate - MEDIAN) / STD_DEV);
    el.mask.style.clipPath =
      'polygon(0 0, ' + percentile + '% 0, ' + percentile + '% 100%, 0 100%)';
    el.percentage.textContent = percentile + '%';

    el.result.hidden = false;
  }

  function showError(message) {
    el.box.hidden = true;
    el.calculating.hidden = true;
    el.result.hidden = true;
    el.errorText.textContent = message;
    el.error.hidden = false;
  }

  /**
   * Foinse: https://github.com/diversen/zscore-probability/blob/main/index.js
   * Cód le John Walker, Gary Perlman, agus Dennis Iversen.
   */
  function poz(z) {
    var Z_MAX = 6;
    var y, x, w;

    if (z == 0.0) {
      x = 0.0;
    } else {
      y = 0.5 * Math.abs(z);
      if (y > Z_MAX * 0.5) {
        x = 1.0;
      } else if (y < 1.0) {
        w = y * y;
        x =
          ((((((((0.000124818987 * w -
            0.001075204047) * w +
            0.005198775019) * w -
            0.019198292004) * w +
            0.059054035642) * w -
            0.151968751364) * w +
            0.319152932694) * w -
            0.5319230073) * w +
            0.797884560593) *
            y *
            2.0;
      } else {
        y -= 2.0;
        x =
          (((((((((((((-0.000045255659 * y + 0.00015252929) * y -
            0.000019538132) * y -
            0.000676904986) * y +
            0.001390604284) * y -
            0.00079462082) * y -
            0.002034254874) * y +
            0.006549791214) * y -
            0.010557625006) * y +
            0.011630447319) * y -
            0.009279453341) * y +
            0.005353579108) * y -
            0.002141268741) * y +
            0.000535310849) * y +
          0.999936657524;
      }
    }
    return z > 0.0 ? (x + 1.0) * 0.5 : (1.0 - x) * 0.5;
  }

  function normalPercentile(z) {
    return Math.max(0, Math.min(100, Math.round((poz(z) + Number.EPSILON) * 10000) / 100));
  }

  async function init() {
    if (!CONFIG.dataUrl) {
      showError('Níor éirigh le lódáil na bhfocal.');
      return;
    }
    try {
      var res = await fetch(CONFIG.dataUrl, { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var text = await res.text();

      // Only keep well-formed "word count" lines: a trailing newline, blank
      // line, or truncated row must never end up in the sample.
      var entries = [];
      text.split('\n').forEach(function (line) {
        var parts = line.trim().split(/\s+/);
        if (parts.length < 2) return;
        var count = Number(parts[1]);
        if (!parts[0] || !Number.isFinite(count) || count <= 0) return;
        entries.push({ word: parts[0], count: count });
      });
      if (entries.length === 0) {
        throw new Error('empty word list');
      }

      var total = entries.reduce(function (sum, entry) {
        return sum + entry.count;
      }, 0);

      lines = entries.map(function (entry) {
        return entry.word;
      });
      frequencyOf = {};
      frequencies = entries.map(function (entry) {
        var freq = entry.count / total;
        frequencyOf[entry.word] = freq;
        return freq;
      });

      startRound();
    } catch (err) {
      console.error('Stór Focal: theip ar lódáil na bhfocal', err);
      showError('Níor éirigh le lódáil na bhfocal. Bain triail eile as.');
    }
  }

  el.yes.addEventListener('click', function () {
    answer(true);
  });
  el.no.addEventListener('click', function () {
    answer(false);
  });
  el.restart.addEventListener('click', function () {
    startRound();
  });

  init();
})();
