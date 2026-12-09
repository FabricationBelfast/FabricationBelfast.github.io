---
title: Stór Focal
date: 2026-12-09 10:00:00 +0000
categories: [gaeilge, projects]
tags: [irish, vocabulary, statistics]
description: Cluiche Gaeilge a thugann meastachán ar mhéid do stóir focail.
image:
  path: /assets/img/stor-focal.png
  alt: Stór Focal — cluiche stór focal Gaeilge le clogchuar de dháileadh na stór focal
---

Cé mhéad focal s'agat? Is cluiche beag é Stór Focal a thugann meastachán ar mhéid do
stóir focail sa Ghaeilge. Taispeántar fiche focal duit agus ní gá duit
ach "Tuigim" nó "Ní Thuigim" a roghnú. Nuair atá na freagraí uilig agat, ríomhtar
an meastachán. Ríomhtar gach rud i do bhrabhsálaí féin — ní sheoltar do chuid freagraí
chuig aon fhreastalaí.

<link rel="stylesheet" href="{{ '/assets/css/stor-focal.css' | relative_url }}">

<div class="stor-focal" lang="ga">
  <div class="game-box">
    <div id="sf-bosca">
      <p class="focail-fheicte" id="sf-focail-fheicte"></p>
      <p class="treoir">An dtuigeann tú cad a chiallaíonn leis an bhfocal seo?</p>
      <p class="ceist-fhocal" id="sf-ceist-fhocal" aria-live="polite"></p>
      <div class="cnaipe-container">
        <button type="button" class="cnaipe cnaipe--tuigim" id="sf-tuigim">Tuigim</button>
        <button type="button" class="cnaipe cnaipe--ni-thuigim" id="sf-ni-thuigim">Ní Thuigim</button>
      </div>
    </div>

    <div class="ag-riomh" id="sf-ag-riomh" hidden>
      <span class="ag-lodail" role="status" aria-label="Ag ríomh an mheastacháin"></span>
    </div>

    <div class="toradh" id="sf-toradh" aria-live="polite" hidden>
      <p class="uimhir-thoradh" id="sf-uimhir-thoradh"></p>
      <div class="clogchuar">
        <img id="sf-culra" src="{{ '/assets/img/bell-curve.png' | relative_url }}" alt="Clogchuar de dháileadh na stór focal">
        <img class="masc" id="sf-masc" src="{{ '/assets/img/bell-curve-overlay.png' | relative_url }}" alt="">
      </div>
      <div class="bosca-teacs">
        <span class="paiste imeall">Íseal</span>
        <span class="paiste">Tá do thoradh níos fearr ná <strong id="sf-ceatadan"></strong> de dhaoine</span>
        <span class="paiste imeall">Ard</span>
      </div>
    </div>

    <div class="earraid" id="sf-earraid" role="alert" hidden>
      <p id="sf-teachtaireacht"></p>
      <div class="cnaipe-container">
        <button type="button" class="cnaipe" id="sf-babhta-nua">Babhta nua</button>
      </div>
    </div>
  </div>
</div>

<script>
  window.STOR_FOCAL_CONFIG = {
    dataUrl: {{ '/assets/data/miniciochtai_gaeilge.txt' | relative_url | jsonify }}
  };
</script>
<script defer src="{{ '/assets/js/stor-focal.js' | relative_url }}"></script>

## Conas a oibrítear an ríomh amach?

Tá an ríomh bunaithe ar [Dhlí Zipf](https://zipfslaw.org/2017/10/31/estimate-your-vocabulary-size/).
Is dlí eimpíreach é a léiríonn go bhfuil minicíocht gach focail i gcomhréir lena chéim sa
liosta minicíochtaí. Nuair a fhaightear sampla easpónantúil de na focail, is féidir
meastachán uasdealraitheachta a dhéanamh ar cé mhéad focal atá feicthe agat, agus as sin
cé mhéad focal atá ar eolas agat.

Mo bhuíochas leis an Ollamh Kevin Scannell as na [liostaí fhocail](https://github.com/kscanne/gaelspell) agus le [Dr Fred Farrell](https://github.com/fredfarrell/vocabsize) a chum an chuid is mó den chód chun an meastachán uasdealraitheachta a dhéanamh.
