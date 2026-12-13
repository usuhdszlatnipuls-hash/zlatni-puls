/* Zlatni puls – mjesečni kalendar aktivnosti: unos, kopiranje klikom na dane, boje, izvoz (PDF, Word, Excel, PDF na Disk, potpisne liste) */
'use strict';
const KAL = (() => {
  const st = { pogled: 'mjesec', datum: new Date(), odabran: null, oznaceni: new Set(), filtar: '', lokFiltar: '', vuci: null };
  let root;

  const zapisi = () => KS.kalendar.filter(e => !istina(e.obrisano));
  function istina(v) { return v === true || v === 'true' || v === 'TRUE' || v === 1; }
  function vidljiv(e) {
    if (st.filtar && !(e.sifra === st.filtar || (st.filtar.length <= 5 && ZZ.akt(e.sifra).grupa === st.filtar))) return false;
    if (st.lokFiltar && !((e.lok || '') + ' ' + (e.lokacija || '')).includes(st.lokFiltar)) return false;
    return true;
  }
  const naDan = iso => zapisi().filter(e => e.datum === iso && vidljiv(e)).sort((a, b) => U.min(a.od) - U.min(b.od));
  /* Boje (dogovor 13.12.2026.): info kutak sivo; savjetovanja (i nutricionističko) žuto; društveno-korisne crveno;
     ostalo po mjestu – Dugo Selo plavo, Rugvica ljubičasto, Brckovljani žuto. */
  function bojaZapisa(e) {
    const a = ZZ.akt(e.sifra), s = String(e.sifra || ''), naz = (e.naziv || '') + ' ' + (a.naziv || '');
    if (a.grupa === 'A4' || /^A4|^IK/i.test(s) || /info kutak/i.test(e.naziv || '')) return ZZ.boja('siva');
    if (a.grupa === 'A3' || /^A3/i.test(s) || /savjetovanj/i.test(e.naziv || '')) return ZZ.boja('žuta');
    if (/^A2\.2\.6/.test(s) || /društveno[- ]korisn/i.test(naz)) return ZZ.boja('crvena');
    const m = ((e.lok || '') + ' ' + (ZZ.lokZa(e.lokacija) || '') + ' ' + (e.lokacija || '')).toLowerCase();
    if (/rugvic|črnec|crnec/.test(m)) return ZZ.boja('ljubičasta');
    if (/brckovljan|štakorov|stakorov|prikraj/.test(m)) return ZZ.boja('žuta');
    if (/dugo selo|zorića|zorica|kažotić|kazotic|gromovi|gdck|guu|suh|mambe/.test(m)) return ZZ.boja('plava');
    return ZZ.boja(e.boja || a.boja);
  }

  function rasponMjeseca(d) {
    const p = new Date(d.getFullYear(), d.getMonth(), 1); const z = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const start = new Date(p); start.setDate(p.getDate() - ((p.getDay() + 6) % 7));
    const kraj = new Date(z); kraj.setDate(z.getDate() + (6 - (z.getDay() + 6) % 7));
    const dani = []; for (let x = new Date(start); x <= kraj; x.setDate(x.getDate() + 1)) dani.push(new Date(x));
    return dani;
  }
  function rasponTjedna(d) { const s = new Date(d); s.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return Array.from({ length: 7 }, (_, i) => { const x = new Date(s); x.setDate(s.getDate() + i); return x; }); }
  const mjNaslov = d => `${ZZ.MJESECI[d.getMonth()]} ${d.getFullYear()}.`;
  const mjZapisi = d => zapisi().filter(e => e.datum.startsWith(`${d.getFullYear()}-${U.pad(d.getMonth() + 1)}`)).sort((a, b) => (a.datum + a.od).localeCompare(b.datum + b.od));

  /* ---------------- Prikaz ---------------- */
  function init(el) { root = el; render(); }
  function render() {
    if (!root || !root.isConnected || (typeof S !== 'undefined' && S.tab && S.tab !== 'kalendar')) return;
    const d = st.datum;
    KS.osiguraj(KS.ym(U.iso(d)), render);
    if (st.pogled === 'tjedan') rasponTjedna(d).forEach(x => KS.osiguraj(KS.ym(U.iso(x)), render));
    let naslov = mjNaslov(d);
    if (st.pogled === 'tjedan') { const t = rasponTjedna(d); naslov = `${U.hr(U.iso(t[0]))} – ${U.hr(U.iso(t[6]))}`; }
    if (st.pogled === 'dan') naslov = `${ZZ.DANI[(d.getDay() + 6) % 7]}, ${U.hr(U.iso(d))}`;
    const opcijeAkt = ZZ.AKTIVNOSTI.map(a => `<option value="${a.s}" ${st.filtar === a.s ? 'selected' : ''}>${a.s} ${U.esc(a.kratko)}</option>`).join('');
    root.innerHTML = `
    <div class="kal-wrap">
      <div class="kal-main">
        <div class="kal-bar">
          <div class="seg">${['mjesec', 'tjedan', 'dan'].map(p => `<button class="${st.pogled === p ? 'on' : ''}" data-pogled="${p}">${p[0].toUpperCase() + p.slice(1)}</button>`).join('')}</div>
          <div class="seg"><button data-nav="-1" title="Natrag">‹</button><button data-nav="0">Danas</button><button data-nav="1" title="Naprijed">›</button></div>
          <h2 class="kal-naslov">${naslov}</h2>
          <div class="kal-izvoz">
            <button data-izvoz="pdf">PDF</button><button data-izvoz="word">Word</button><button data-izvoz="excel">Excel</button>
            <button data-izvoz="disk" title="PDF kalendara u mapu „Kalendari aktivnosti” – kopira se u mapu svakog termina">PDF na Disk</button><button data-izvoz="potpisne" class="gold">Potpisne liste</button>
          </div>
        </div>
        <div class="kal-filtri">
          <select id="kfAkt"><option value="">Sve aktivnosti</option>
            <optgroup label="Skupine"><option value="A1" ${st.filtar === 'A1' ? 'selected' : ''}>A1 Edukacije OCD</option><option value="EDU" ${st.filtar === 'EDU' ? 'selected' : ''}>A2.1 Edukativne</option><option value="FPS" ${st.filtar === 'FPS' ? 'selected' : ''}>A2.2 Fizičke, psihičke, socijalne</option><option value="A3" ${st.filtar === 'A3' ? 'selected' : ''}>A3 Savjetovanja</option><option value="A4" ${st.filtar === 'A4' ? 'selected' : ''}>A4 Info kutak</option></optgroup>
            <optgroup label="Aktivnosti">${opcijeAkt}</optgroup></select>
          <select id="kfLok"><option value="">Sve lokacije</option>${ZZ.OPCINE.map(o => `<option ${st.lokFiltar === o ? 'selected' : ''}>${o}</option>`).join('')}</select>
          <span class="muted">${mjZapisi(d).length} aktivnosti u mjesecu · klik na dan = novi unos · klik na aktivnost = uređivanje, zatim klik na druge dane = kopija</span>
        </div>
        <div id="kalGrid" class="kal-grid-wrap">${st.pogled === 'mjesec' ? gridMjesec() : st.pogled === 'tjedan' ? gridTjedan() : gridDan()}</div>
      </div>
      <aside class="kal-panel" id="kalPanel">${panel()}</aside>
    </div>`;
    vezi();
  }

  function chip(e) {
    const b = bojaZapisa(e); const a = ZZ.akt(e.sifra);
    const sel = st.odabran === e.id ? ' sel' : '';
    const otk = e.status === 'Otkazano' ? ' otk' : '';
    const odr = e.status === 'Održano' ? '<span class="odr" title="Održano">✓</span>' : '';
    return `<div class="ev${sel}${otk}" draggable="true" data-id="${e.id}" style="background:${b.bg};border-left-color:${b.rub}">
      <div class="ev-t"><b>${U.esc(U.vrijeme(e))}</b> ${odr}<span class="ev-s">${U.esc(a.s === 'OST' ? '' : a.s)}</span></div>
      <div class="ev-n">${U.esc(e.naziv || a.naziv)}</div>
      <div class="ev-l">${U.esc((e.lokacija || '').split(',')[0])}${e.voditelj ? ' · ' + U.esc(e.voditelj) : ''}</div></div>`;
  }
  function gridMjesec() {
    const d = st.datum; const dani = rasponMjeseca(d); const danas = U.iso(new Date());
    let h = '<div class="kal-grid">' + ZZ.DANI_K.map(x => `<div class="kal-hd">${x}</div>`).join('');
    for (const x of dani) {
      const iso = U.iso(x); const izvan = x.getMonth() !== d.getMonth();
      const vik = x.getDay() === 0 || x.getDay() === 6;
      const ozn = st.oznaceni.has(iso) ? ' ozn' : '';
      h += `<div class="kal-dan${izvan ? ' izvan' : ''}${vik ? ' vik' : ''}${iso === danas ? ' danas' : ''}${ozn}" data-dan="${iso}">
        <div class="kal-br"><span>${x.getDate()}.</span>${st.oznaceni.has(iso) ? '<span class="kopija-oz">+ kopija</span>' : ''}</div>
        ${naDan(iso).map(chip).join('')}</div>`;
    }
    return h + '</div>';
  }
  function gridTjedan() {
    const t = rasponTjedna(st.datum); const danas = U.iso(new Date());
    return '<div class="kal-grid tjedan">' + t.map((x, i) => `<div class="kal-hd">${ZZ.DANI_K[i]} ${x.getDate()}.${x.getMonth() + 1}.</div>`).join('') +
      t.map(x => { const iso = U.iso(x); return `<div class="kal-dan visoki${iso === danas ? ' danas' : ''}${st.oznaceni.has(iso) ? ' ozn' : ''}" data-dan="${iso}">${naDan(iso).map(chip).join('')}</div>`; }).join('') + '</div>';
  }
  function gridDan() {
    const iso = U.iso(st.datum); const l = naDan(iso);
    return `<div class="kal-dan-lista" data-dan="${iso}">${l.length ? l.map(chip).join('') : '<p class="muted">Nema aktivnosti. Klikni ovdje za novi unos.</p>'}</div>`;
  }

  /* ---------------- Panel za unos ---------------- */
  function trenutni() { return st.odabran ? KS.kalendar.find(e => e.id === st.odabran) : null; }
  function panel() {
    const e = (trenutni() && st.urednicki) ? Object.assign({}, trenutni(), st.urednicki) : trenutni() || st.nacrt || { datum: U.iso(st.datum), od: '', do: '', sifra: '', naziv: '', lokacija: '', voditelj: '', opis: '', boja: '', web: true, status: 'Planirano' };
    const a = e.sifra ? ZZ.akt(e.sifra) : null;
    const bojaK = e.boja || (a ? a.boja : 'plava');
    const voditelji = [...new Set(zapisi().map(x => x.voditelj).filter(Boolean))].sort();
    const lokacije = [...new Set(ZZ.LOKACIJE.map(l => l.naziv).concat(zapisi().map(x => x.lokacija).filter(Boolean)))];
    const oz = [...st.oznaceni].sort();
    return `
      <h3>${trenutni() ? 'Uredi aktivnost' : 'Unos aktivnosti'}</h3>
      <label>Aktivnost (šifra)
        <select id="fSifra"><option value="">– odaberi –</option>
          ${grupe().map(([g, l]) => `<optgroup label="${g}">${l.map(x => `<option value="${x.s}" ${e.sifra === x.s ? 'selected' : ''}>${x.s === 'OST' ? '' : x.s + ' '}${U.esc(x.naziv)}</option>`).join('')}</optgroup>`).join('')}
        </select></label>
      <label>Naziv (prikazuje se u kalendaru)<input id="fNaziv" value="${U.esc(e.naziv)}" placeholder="npr. Kognitivne radionice – pjesnička večer"></label>
      <div class="row2"><label>Datum<input type="date" id="fDatum" value="${e.datum}"></label>
        <label>Status<select id="fStatus">${['Planirano', 'Održano', 'Otkazano'].map(s => `<option ${e.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label></div>
      <div class="row2"><label>Od<input type="time" id="fOd" value="${e.od || ''}"></label><label>Do<input type="time" id="fDo" value="${e.do || ''}"></label></div>
      <label>Mjesto održavanja<input id="fLok" list="dlLok" value="${U.esc(e.lokacija)}" placeholder="Adresa ili prostor"></label>
      <datalist id="dlLok">${lokacije.map(l => `<option value="${U.esc(l)}">`).join('')}</datalist>
      <label>Voditelj / provoditelj<input id="fVod" list="dlVod" value="${U.esc(e.voditelj)}" placeholder="Ime i prezime"></label>
      <datalist id="dlVod">${voditelji.map(l => `<option value="${U.esc(l)}">`).join('')}</datalist>
      <label>Opis / napomena<textarea id="fOpis" rows="2" placeholder="Kratki opis ili sadržaj objave">${U.esc(e.opis)}</textarea></label>
      <div class="lbl">Boja prikaza</div>
      <div class="boje">${ZZ.BOJE.map(b => `<button class="bj${bojaK === b.k ? ' on' : ''}" data-boja="${b.k}" title="${b.k}" style="background:${b.bg};border-color:${b.rub}"></button>`).join('')}</div>
      <div class="row2"><label class="chk"><input type="checkbox" id="fWeb" ${istina(e.web) || e.web === undefined ? 'checked' : ''}> Vidljivo na web stranici</label>
        <label>Redaka za potpis<input type="number" id="fRed" min="1" max="40" value="${e.redaka || (a ? a.redaka : 12)}"></label></div>
      <div class="kopiraj ${trenutni() ? '' : 'skriveno'}">
        <div class="lbl">Kopiraj na druge dane</div>
        <p class="muted">Klikni dane u kalendaru (možeš prijeći i na drugi mjesec). Ista aktivnost sa svim podacima sprema se na svaki označeni dan.</p>
        <div class="oz-lista">${oz.length ? oz.map(x => `<span class="oz" data-makni="${x}">${U.hr(x)} ✕</span>`).join('') : '<span class="muted">Nijedan dan nije označen.</span>'}</div>
        <div class="row2"><label>Ili tjedno do<input type="date" id="fTjedno"></label><button class="btn sec" id="bTjedno" type="button">Označi tjedno</button></div>
      </div>
      <div class="akcije">
        <button class="btn" id="bSpremi">${oz.length ? `Spremi + ${oz.length} kopij${oz.length === 1 ? 'a' : 'e'}` : 'Spremi'}</button>
        <button class="btn sec" id="bNovi">Novi unos</button>
        ${trenutni() ? '<button class="btn sec" id="bPL">Potpisna lista PDF</button><button class="btn sec" id="bPLw">Potpisna lista Word</button><button class="btn del" id="bObrisi">Obriši</button>' : ''}
      </div>
      ${trenutni() ? `<p class="muted mali">ID ${U.esc(e.id)}${e.izvor ? ' · ' + U.esc(e.izvor) : ''}</p>` : ''}
      <hr><div class="legenda"><div class="lbl">Legenda</div>${legenda()}</div>`;
  }
  function grupe() {
    const n = { A1: 'A1 – edukacije OCD', EDU: 'A2.1 – edukativne aktivnosti', FPS: 'A2.2 – fizičke, psihičke i socijalne', A3: 'A3 – savjetovanja', A4: 'A4 – info kutak', OST: 'Ostalo' };
    const g = {}; Object.values(n).forEach(x => g[x] = []);
    for (const a of ZZ.AKTIVNOSTI) g[n[a.grupa] || 'Ostalo'].push(a);
    return Object.entries(g);
  }
  function legenda() {
    const u = new Map(); for (const e of mjZapisi(st.datum)) { const a = ZZ.akt(e.sifra); const b = bojaZapisa(e); u.set(a.s + b.k, { a, b }); }
    return [...u.values()].map(({ a, b }) => `<div class="leg"><span style="background:${b.bg};border-color:${b.rub}"></span>${U.esc(a.s === 'OST' ? 'Ostalo' : a.s + ' ' + a.kratko)}</div>`).join('') || '<span class="muted">—</span>';
  }

  function citajFormu() {
    const g = id => document.getElementById(id);
    const bojaOn = root.querySelector('.bj.on');
    return {
      sifra: g('fSifra').value || 'OST', naziv: g('fNaziv').value.trim(), datum: g('fDatum').value, od: g('fOd').value, do: g('fDo').value,
      lokacija: g('fLok').value.trim(), lok: ZZ.lokZa(g('fLok').value.trim()), voditelj: g('fVod').value.trim(), opis: g('fOpis').value.trim(), boja: bojaOn ? bojaOn.dataset.boja : '',
      web: g('fWeb').checked, redaka: +g('fRed').value || '', status: g('fStatus').value
    };
  }

  /* ---------------- Događaji ---------------- */
  function vezi() {
    root.querySelectorAll('[data-pogled]').forEach(b => b.onclick = () => { st.pogled = b.dataset.pogled; render(); });
    root.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => {
      const n = +b.dataset.nav; const d = st.datum;
      if (n === 0) st.datum = new Date();
      else if (st.pogled === 'mjesec') st.datum = new Date(d.getFullYear(), d.getMonth() + n, 1);
      else if (st.pogled === 'tjedan') st.datum = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * n);
      else st.datum = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
      zadrziNacrt(); render();
    });
    root.querySelector('#kfAkt').onchange = ev => { st.filtar = ev.target.value; zadrziNacrt(); render(); };
    root.querySelector('#kfLok').onchange = ev => { st.lokFiltar = ev.target.value; zadrziNacrt(); render(); };
    root.querySelectorAll('[data-izvoz]').forEach(b => b.onclick = () => IZVOZ[b.dataset.izvoz]());

    const grid = root.querySelector('#kalGrid');
    grid.addEventListener('click', ev => {
      const chipEl = ev.target.closest('.ev');
      if (chipEl) { ev.stopPropagation(); odaberi(chipEl.dataset.id); return; }
      const dan = ev.target.closest('[data-dan]'); if (!dan) return;
      const iso = dan.dataset.dan;
      if (st.odabran) { // način kopiranja
        const e = trenutni();
        if (e && e.datum === iso) return;
        st.oznaceni.has(iso) ? st.oznaceni.delete(iso) : st.oznaceni.add(iso);
        zadrziNacrt(); render(); return;
      }
      // novi unos za taj dan (zadrži već upisane podatke u nacrtu)
      zadrziNacrt(); st.nacrt = Object.assign(st.nacrt || {}, { datum: iso }); st.datum = U.izIso(iso);
      render(); const f = document.getElementById(st.nacrt.sifra ? 'fOd' : 'fSifra'); f && f.focus();
    });
    // povlačenje = premještanje (Ctrl = kopija)
    grid.addEventListener('dragstart', ev => { const c = ev.target.closest('.ev'); if (c) { st.vuci = c.dataset.id; ev.dataTransfer.effectAllowed = 'copyMove'; } });
    grid.addEventListener('dragover', ev => { if (st.vuci && ev.target.closest('[data-dan]')) { ev.preventDefault(); ev.dataTransfer.dropEffect = ev.ctrlKey ? 'copy' : 'move'; } });
    grid.addEventListener('drop', async ev => {
      const dan = ev.target.closest('[data-dan]'); if (!dan || !st.vuci) return; ev.preventDefault();
      const e = KS.kalendar.find(x => x.id === st.vuci); st.vuci = null; if (!e || e.datum === dan.dataset.dan) return;
      if (ev.ctrlKey || ev.altKey) { await KS.spremi('kalendar', Object.assign({}, e, { id: U.id('K'), datum: dan.dataset.dan, status: 'Planirano', izvor: 'kopija ' + e.id })); U.toast('Kopirano na ' + U.hr(dan.dataset.dan)); }
      else { e.datum = dan.dataset.dan; await KS.spremi('kalendar', e); U.toast('Premješteno na ' + U.hr(dan.dataset.dan)); }
      render();
    });

    const g = id => document.getElementById(id);
    g('fSifra').onchange = () => {
      const a = ZZ.akt(g('fSifra').value);
      if (!g('fNaziv').value || ZZ.AKTIVNOSTI.some(x => x.naziv === g('fNaziv').value)) g('fNaziv').value = a.s === 'OST' ? '' : a.naziv;
      if (!g('fLok').value && a.lok) g('fLok').value = ZZ.lok(a.lok).naziv;
      if (!g('fVod').value && a.voditelj) g('fVod').value = a.voditelj;
      g('fRed').value = a.redaka;
      root.querySelectorAll('.bj').forEach(b => b.classList.toggle('on', b.dataset.boja === a.boja));
      if (a.web === false) g('fWeb').checked = false;
    };
    g('fOd').onchange = () => { if (g('fOd').value && !g('fDo').value) { const m = U.min(g('fOd').value) + 60; g('fDo').value = U.pad(Math.floor(m / 60) % 24) + ':' + U.pad(m % 60); } };
    root.querySelectorAll('.bj').forEach(b => b.onclick = () => { root.querySelectorAll('.bj').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
    root.querySelectorAll('[data-makni]').forEach(s => s.onclick = () => { st.oznaceni.delete(s.dataset.makni); zadrziNacrt(); render(); });
    g('bTjedno') && (g('bTjedno').onclick = () => {
      const e = trenutni(); const do_ = g('fTjedno').value; if (!e || !do_) return U.toast('Odaberi datum do kojeg se ponavlja.');
      for (let x = U.izIso(e.datum); U.iso(x) <= do_; x.setDate(x.getDate() + 7)) if (U.iso(x) !== e.datum) st.oznaceni.add(U.iso(x));
      zadrziNacrt(); render();
    });
    g('bSpremi').onclick = spremi;
    g('bNovi').onclick = () => { st.odabran = null; st.nacrt = null; st.urednicki = null; st.oznaceni.clear(); render(); };
    g('bObrisi') && (g('bObrisi').onclick = obrisi);
    g('bPL') && (g('bPL').onclick = async () => { const e = trenutni(); otvoriIspis(await potpisneHtml([e]), 'Potpisna_lista_' + e.datum, false); });
    g('bPLw') && (g('bPLw').onclick = async () => { const e = trenutni(); potpisneWord([e], 'Potpisna_lista_' + e.datum); });
  }
  function zadrziNacrt() {
    const f = document.getElementById('fSifra'); if (!f) return;
    const v = citajFormu();
    if (st.odabran) { st.urednicki = v; } else st.nacrt = v;
  }
  function odaberi(id) {
    if (st.odabran === id) return;
    st.odabran = id; st.oznaceni.clear(); st.nacrt = null; st.urednicki = null;
    const e = trenutni(); if (e && st.pogled !== 'mjesec') st.datum = U.izIso(e.datum);
    render();
  }

  async function spremi() {
    const v = citajFormu();
    if (!v.datum) return U.toast('Upiši datum.', 'err');
    if (v.od && v.do && U.min(v.do) <= U.min(v.od)) return U.toast('Vrijeme „do” mora biti nakon „od”.', 'err');
    if (!v.naziv) v.naziv = ZZ.akt(v.sifra).naziv;
    let e = trenutni();
    if (!e || e.sifra !== v.sifra || !e.kratko) v.kratko = ZZ.akt(v.sifra).kratko;
    if (!v.lok && e && e.lokacija === v.lokacija) v.lok = e.lok;
    if (e) Object.assign(e, v); else e = Object.assign({ id: U.id('K'), izvor: 'aplikacija' }, v);
    await KS.spremi('kalendar', e);
    const kopije = [...st.oznaceni].map(d => Object.assign({}, e, { id: U.id('K'), datum: d, status: 'Planirano', izvor: 'kopija ' + e.id }));
    if (kopije.length) await KS.spremiVise('kalendar', kopije);
    U.toast(kopije.length ? `Spremljeno + ${kopije.length} kopija` : 'Spremljeno');
    st.odabran = e.id; st.oznaceni.clear(); st.nacrt = null; st.urednicki = null; render();
  }
  async function obrisi() {
    const e = trenutni(); if (!e) return;
    if (!confirm(`Obrisati „${e.naziv}” ${U.hr(e.datum)} ${U.vrijeme(e)}?`)) return;
    e.obrisano = true; await KS.spremi('kalendar', e); st.odabran = null; render(); U.toast('Obrisano');
  }

  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && root && root.isConnected && S.tab === 'kalendar' && (st.odabran || st.oznaceni.size)) { st.odabran = null; st.oznaceni.clear(); render(); }
  });

  /* ---------------- Izvozi ---------------- */
  function zaJavno() { return mjZapisi(st.datum).filter(e => (istina(e.web) || e.web === undefined || e.web === '') && e.status !== 'Otkazano' && vidljiv(e)); }
  function tjedniRedovi(lista) { // [[dan0..dan6]] za mjesec
    const d = st.datum; const dani = rasponMjeseca(d); const t = [];
    for (let i = 0; i < dani.length; i += 7) t.push(dani.slice(i, i + 7));
    const imaVikend = lista.some(e => U.dan(e.datum) >= 5);
    return { tjedni: t, n: imaVikend ? 7 : 5 };
  }
  async function posterHtml(zaWord) {
    const d = st.datum; const lista = zaJavno();
    const { tjedni, n } = tjedniRedovi(lista);
    const logo = zaWord ? 'logo.jpg' : await U.slikaUrl('logo.jpg');
    const traka = zaWord ? 'traka.png' : await U.slikaUrl('traka.png');
    const naslov = `${ZZ.MJESECI[d.getMonth()].toUpperCase()} – RASPORED AKTIVNOSTI ZLATNI PULS, ${U.pad(d.getMonth() + 1)}.${d.getFullYear()}.`;
    let tablica = `<table class="pt" style="width:100%;border-collapse:collapse;table-layout:fixed;font-family:Calibri,Arial,sans-serif">
      <tr>${ZZ.DANI.slice(0, n).map(x => `<th style="background:#0f2f6b;color:#fff;padding:5px;font-size:11pt;border:1px solid #fff">${x.toUpperCase()}</th>`).join('')}</tr>`;
    for (const t of tjedni) {
      const uMj = t.slice(0, n).some(x => x.getMonth() === d.getMonth()); if (!uMj) continue;
      tablica += '<tr>' + t.slice(0, n).map(x => {
        const iso = U.iso(x); const izvan = x.getMonth() !== d.getMonth();
        const ev = izvan ? [] : lista.filter(e => e.datum === iso).sort((a, b) => U.min(a.od) - U.min(b.od));
        return `<td style="vertical-align:top;border:1px solid #D9DEEA;padding:3px;background:${izvan ? '#F1F3F9' : '#fff'};height:70px">
          <div style="font-weight:bold;color:#0f2f6b;font-size:10pt;margin-bottom:2px">${izvan ? '' : x.getDate() + '.'}</div>
          ${ev.map(e => { const b = bojaZapisa(e); return `<div style="background:${b.bg};border-left:3px solid ${b.rub};padding:2px 3px;margin:0 0 2px;font-size:7.5pt;line-height:1.2"><b>${U.esc(U.vrijeme(e))}</b> ${U.esc(e.naziv)}${e.lokacija ? ' <i>(' + U.esc(e.lokacija.split(',')[0]) + ')</i>' : ''}</div>`; }).join('')}</td>`;
      }).join('') + '</tr>';
    }
    tablica += '</table>';
    const leg = [...new Map(lista.map(e => [ZZ.akt(e.sifra).s + '|' + bojaZapisa(e).k, e])).values()].map(e => { const b = bojaZapisa(e); const a = ZZ.akt(e.sifra); return `<span style="display:inline-block;margin:0 10px 3px 0;font-size:8pt"><span style="display:inline-block;width:10px;height:10px;background:${b.bg};border:1px solid ${b.rub};vertical-align:middle"></span> ${U.esc(a.s === 'OST' ? 'Ostalo' : a.kratko)}</span>`; }).join('');
    return `<div class="poster" style="font-family:Calibri,Arial,sans-serif;color:#2b2b2b">
      <table style="width:100%;border-collapse:collapse"><tr>
        <td style="width:90px"><img src="${logo}" style="height:62px" height="62"></td>
        <td style="text-align:center"><div style="font-size:15pt;font-weight:bold;color:#0f2f6b">${naslov}</div>
          <div style="font-size:9pt;color:#5d6678">Dugo Selo · Brckovljani · Rugvica · Radionice su besplatne za umirovljenike i osobe 55+ · ${ZZ.PROJEKT.prijavitelj}</div></td>
        <td style="width:90px"></td></tr></table>
      <div style="margin:6px 0">${tablica}</div>
      <div style="margin:4px 0">${leg}</div>
      <div style="text-align:center;margin-top:6px"><img src="${traka}" style="width:58%;max-width:760px" width="560"></div>
      <div style="font-size:6.5pt;text-align:center;color:#555;margin-top:3px">${U.esc(ZZ.DISCLAIMER)}</div></div>`;
  }
  function otvoriIspis(html, naslov, polozeno, stani) {
    const w = window.open('', '_blank');
    if (!w) return U.toast('Dopusti skočne prozore za ispis.', 'err');
    w.document.write(`<!doctype html><html lang="hr"><head><meta charset="utf-8"><title>${U.esc(naslov)}</title><style>
      @page{size:A4 ${polozeno ? 'landscape' : 'portrait'};margin:9mm} body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
      .str{page-break-after:always} .str:last-child{page-break-after:auto} .bar{position:sticky;top:0;background:#F4F6FB;padding:8px;border-bottom:1px solid #ddd;font-family:Arial}
      @media print{.bar{display:none}}</style></head><body><div class="bar"><button onclick="print()">Ispiši / Spremi kao PDF</button> <small>U dijaloškom okviru odaberi „Spremi kao PDF”.</small></div>${html}${stani ? `<script>(function(){var p=document.querySelector('.poster');if(!p)return;var mmH=${polozeno ? 192 : 279},mmW=${polozeno ? 279 : 192};var px=96/25.4;var f=Math.min(1,(mmH*px)/p.scrollHeight,(mmW*px)/p.scrollWidth);if(f<1){p.style.zoom=f;}})();<\/script>` : ''}</body></html>`);
    w.document.close(); setTimeout(() => { try { w.focus(); w.print(); } catch (e) { } }, 700);
  }
  function imeMj() { const d = st.datum; return `${d.getFullYear()}-${U.pad(d.getMonth() + 1)}_${ZZ.MJESECI[d.getMonth()]}`; }

  const IZVOZ = {
    async pdf() { otvoriIspis(`<div style="width:279mm">${await posterHtml(false)}</div>`, 'Kalendar_Zlatni_puls_' + imeMj(), true, true); },
    async disk() {
      const d = st.datum, ym = `${d.getFullYear()}-${U.pad(d.getMonth() + 1)}`;
      try {
        U.toast('Šaljem kalendar na Disk…');
        const r = await ZP.api('kalendarPdf', ym, await posterHtml(false));
        KS.modal(`<h3>Kalendar spremljen na Disk</h3><p><a href="${U.esc(r.url)}" target="_blank" rel="noopener">${U.esc(r.naziv)}</a></p><p class="muted">Mapa „Kalendari aktivnosti”. Kopira se u mapu svakog termina tog mjeseca kad se u Provedbi otvori termin.</p>`);
      } catch (e) { U.toast('Kalendar nije spremljen: ' + e.message); }
    },
    async word() {
      const body = await posterHtml(true);
      const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Kalendar</title>
      <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]-->
      <style>@page WordSection1{size:841.9pt 595.3pt;mso-page-orientation:landscape;margin:28pt 28pt 28pt 28pt} div.WordSection1{page:WordSection1} td,th{font-family:Calibri}</style></head>
      <body><div class="WordSection1">${body}</div></body></html>`;
      U.preuzmi(await DOC.wordMhtml(html, { 'logo.jpg': 'logo.jpg', 'traka.png': 'traka.png' }), `Kalendar_Zlatni_puls_${imeMj()}.doc`);
    },
    async excel() {
      const d = st.datum; const lista = mjZapisi(d).filter(vidljiv); const { tjedni } = tjedniRedovi(lista);
      const hdr = s => ({ v: s, b: true, fill: '#DCE3F3' });
      const mreza = [[{ v: `${ZZ.MJESECI[d.getMonth()].toUpperCase()} ${d.getFullYear()}. – Kalendar aktivnosti · ${ZZ.PROJEKT.naziv} · ${ZZ.PROJEKT.kod}`, b: true }], ZZ.DANI.map(hdr)];
      const visine = [22, 18];
      for (const t of tjedni) {
        if (!t.some(x => x.getMonth() === d.getMonth())) continue;
        mreza.push(t.map(x => x.getMonth() === d.getMonth() ? { v: x.getDate() + '.', b: true } : ''));
        visine.push(16);
        let max = 1;
        const red = t.map(x => { const ev = lista.filter(e => e.datum === U.iso(x)).sort((a, b) => U.min(a.od) - U.min(b.od)); max = Math.max(max, ev.length); return { v: ev.map(e => `${U.vrijeme(e)} ${e.naziv}${e.lokacija ? ' (' + e.lokacija.split(',')[0] + ')' : ''}`).join('\n'), wrap: true }; });
        mreza.push(red); visine.push(Math.min(400, 14 * max + 4));
      }
      const popis = [['Datum', 'Dan', 'Od', 'Do', 'Šifra', 'Aktivnost', 'Naziv', 'Lokacija', 'Voditelj', 'Status', 'Web', 'Opis'].map(hdr)];
      for (const e of lista) {
        const b = bojaZapisa(e); const a = ZZ.akt(e.sifra);
        popis.push([U.hr2(e.datum), ZZ.DANI[U.dan(e.datum)], e.od, e.do, a.s, a.naziv, e.naziv, e.lokacija, e.voditelj, e.status, istina(e.web) ? 'DA' : 'NE', e.opis].map(v => ({ v: v || '', fill: b.bg })));
      }
      const blob = await DOC.xlsx([
        { ime: 'Mjesečni pregled', redovi: mreza, sirine: [30, 30, 30, 30, 30, 22, 22], visine, polozeno: true },
        { ime: 'Popis aktivnosti', redovi: popis, sirine: [12, 12, 7, 7, 11, 30, 38, 40, 22, 11, 6, 30], zamrzni: 1, polozeno: true }
      ]);
      U.preuzmi(blob, `Kalendar_Zlatni_puls_${imeMj()}.xlsx`);
    },
    async webador() {
      const lista = zaJavno(); const d = st.datum;
      const logo = await U.slikaUrl('assets/logo-zzbs-web.png');
      const { tjedni, n } = tjedniRedovi(lista);
      const css = `.zzbs-kal{font-family:Arial,Helvetica,sans-serif;color:#2b2b2b;max-width:1100px;margin:0 auto}.zzbs-kal h3{color:#0f2f6b;text-align:center;margin:6px 0 2px;font-size:20px}.zzbs-kal .pod{text-align:center;color:#5d6678;font-size:13px;margin-bottom:8px}.zzbs-kal table{width:100%;border-collapse:collapse;table-layout:fixed}.zzbs-kal th{background:#0f2f6b;color:#fff;padding:6px;font-size:13px}.zzbs-kal td{vertical-align:top;border:1px solid #D9DEEA;padding:4px;height:80px}.zzbs-kal td.x{background:#F6F1E9}.zzbs-kal .d{font-weight:bold;color:#0f2f6b;font-size:13px}.zzbs-kal .e{border-left:3px solid;padding:3px 4px;margin:3px 0;font-size:12px;line-height:1.25;border-radius:3px}.zzbs-kal .e b{display:block}.zzbs-kal .l{font-size:11px;color:#555}@media(max-width:700px){.zzbs-kal table,.zzbs-kal tbody,.zzbs-kal tr,.zzbs-kal td{display:block;width:auto;height:auto}.zzbs-kal th{display:none}.zzbs-kal td.x,.zzbs-kal td.p{display:none}}`;
      let t = `<table><tr>${ZZ.DANI.slice(0, n).map(x => `<th>${x}</th>`).join('')}</tr>`;
      for (const w of tjedni) {
        if (!w.slice(0, n).some(x => x.getMonth() === d.getMonth())) continue;
        t += '<tr>' + w.slice(0, n).map(x => {
          if (x.getMonth() !== d.getMonth()) return '<td class="x"></td>';
          const ev = lista.filter(e => e.datum === U.iso(x)).sort((a, b) => U.min(a.od) - U.min(b.od));
          return `<td class="${ev.length ? '' : 'p'}"><div class="d">${ZZ.DANI_K[(x.getDay() + 6) % 7]} ${x.getDate()}.${x.getMonth() + 1}.</div>${ev.map(e => { const b = bojaZapisa(e); return `<div class="e" style="background:${b.bg};border-color:${b.rub}"><b>${U.esc(U.vrijeme(e))}</b>${U.esc(e.naziv)}<div class="l">${U.esc((e.lokacija || '').split(',')[0])}</div></div>`; }).join('')}</td>`;
        }).join('') + '</tr>';
      }
      t += '</table>';
      const html = `<!-- Zajedno za bolje sutra – kalendar ${ZZ.MJESECI[d.getMonth()]} ${d.getFullYear()}. (zalijepiti u Webador: Ugradi kod / HTML) -->\n<div class="zzbs-kal"><style>${css}</style><div style="text-align:center"><img src="${logo}" alt="Zajedno za bolje sutra" style="height:70px"></div><h3>Raspored aktivnosti – ${ZZ.MJESECI[d.getMonth()]} ${d.getFullYear()}.</h3><div class="pod">Radionice su besplatne za umirovljenike i osobe 55+ · Prijave: ${ZZ.PROJEKT.telefonPrijave}</div>${t}<p style="font-size:10px;color:#777;text-align:center;margin-top:8px">${U.esc(ZZ.DISCLAIMER)}</p></div>`;
      const json = JSON.stringify({ projekt: ZZ.PROJEKT.naziv, kod: ZZ.PROJEKT.kod, mjesec: `${d.getFullYear()}-${U.pad(d.getMonth() + 1)}`, aktivnosti: lista.map(e => ({ datum: e.datum, od: e.od, do: e.do, sifra: e.sifra, naziv: e.naziv, lokacija: e.lokacija, voditelj: e.voditelj, boja: bojaZapisa(e).bg })) }, null, 1);
      KS.modal(`<h3>Webador – kod za ljepljenje</h3>
        <p class="muted">U Webadoru dodaj element <b>„Ugradi kod” / HTML</b> i zalijepi sadržaj. Prikazuju se samo aktivnosti označene „Vidljivo na web stranici” (${lista.length}).</p>
        <textarea id="wbHtml" rows="10" style="width:100%;font-family:monospace;font-size:11px">${U.esc(html)}</textarea>
        <div class="akcije"><button class="btn" id="wbKop">Kopiraj HTML</button><button class="btn sec" id="wbPre">Preuzmi .html</button><button class="btn sec" id="wbJson">Preuzmi JSON</button></div>
        <div class="lbl" style="margin-top:10px">Pregled</div><div style="border:1px solid #ddd;padding:8px;max-height:320px;overflow:auto">${html}</div>`);
      document.getElementById('wbKop').onclick = async () => { try { await navigator.clipboard.writeText(html); U.toast('HTML kopiran'); } catch (e) { document.getElementById('wbHtml').select(); document.execCommand('copy'); U.toast('HTML kopiran'); } };
      document.getElementById('wbPre').onclick = () => U.preuzmi(new Blob([html], { type: 'text/html' }), `Webador_kalendar_${imeMj()}.html`);
      document.getElementById('wbJson').onclick = () => U.preuzmi(new Blob([json], { type: 'application/json' }), `Webador_kalendar_${imeMj()}.json`);
    },
    async potpisne() {
      const svi = mjZapisi(st.datum).filter(e => e.status !== 'Otkazano' && vidljiv(e));
      const t = trenutni();
      KS.modal(`<h3>Potpisne liste iz kalendara – ${mjNaslov(st.datum)}</h3>
        <p class="muted">Potpisna lista Zlatni puls (Rbr, ime i prezime, datum rođenja, potpis; potpisuje koordinatorica) s upisanim nazivom aktivnosti, datumom, vremenom, lokacijom i voditeljem. ${st.filtar || st.lokFiltar ? '<b>Primijenjen je filtar iz kalendara.</b>' : ''}</p>
        <label>Raspon<select id="plRaspon">
          <option value="mj">Cijeli mjesec (${svi.length})</option>
          ${t ? `<option value="jedan" selected>Samo odabrana: ${U.esc(t.naziv)} ${U.hr(t.datum)}</option>` : ''}
          ${[...new Set(svi.map(e => e.datum))].map(x => `<option value="d:${x}">${U.hr(x)} (${svi.filter(e => e.datum === x).length})</option>`).join('')}
        </select></label>
        <div class="akcije"><button class="btn" id="plPdf">PDF (za ispis)</button><button class="btn sec" id="plDoc">Word (.doc)</button></div>`);
      const odabrani = () => { const r = document.getElementById('plRaspon').value; return r === 'mj' ? svi : r === 'jedan' ? [t] : svi.filter(e => e.datum === r.slice(2)); };
      document.getElementById('plPdf').onclick = async () => otvoriIspis(await potpisneHtml(odabrani()), 'Potpisne_liste_' + imeMj(), false);
      document.getElementById('plDoc').onclick = async () => potpisneWord(odabrani(), 'Potpisne_liste_' + imeMj());
    }
  };

  /* Adresa prostora (za potpisnu listu: „Lokacija, adresa”) */
  const ADRESE = [
    [/sportsk|kažotića 2|kazotica 2/i, 'Ul. biskupa A. Kažotića 2, Dugo Selo'],
    [/crne mambe|dom branitelja|kažotića 4|kazotica 4/i, 'Ul. biskupa A. Kažotića 4, Dugo Selo'],
    [/gradsk[a-z]* udrug|guu|zorića 23|zorica 23/i, 'Josipa Zorića 23 A, Dugo Selo'],
    [/crven|gdck|gromovi/i, 'Ulica 2. gardijske brigade „Gromovi” 3, Dugo Selo'],
    [/štakorov|stakorov/i, 'Zagrebačka ulica 33, Štakorovec'],
    [/umirovljenika brckovljani|uu brckovljani|prikraj/i, 'Prikraj, Stjepana Radića 23, Brckovljani'],
    [/črnec|crnec/i, 'Posavska ulica 2, Črnec'],
    [/dom rugvica|društveni dom rugvica|tuđmana|tudmana/i, 'Trg dr. Franje Tuđmana 1, Rugvica'],
    [/suh|usuh|zorića 17|zorica 17/i, 'Josipa Zorića 17, Dugo Selo']
  ];
  function lokacijaAdresa(lok) {
    lok = String(lok || '').trim();
    if (!lok) return '';
    if (/\d/.test(lok) && /,/.test(lok)) return lok;            // adresa je već upisana
    const a = ADRESE.find(x => x[0].test(lok));
    return a ? lok + ', ' + a[1] : lok;
  }
  let trakaV2 = null;
  async function traka() {
    if (trakaV2 === null) { try { const r = await fetch('traka-v2.png', { method: 'HEAD' }); trakaV2 = r.ok && /image/.test(r.headers.get('content-type') || ''); } catch (e) { trakaV2 = false; } }
    return trakaV2 ? 'traka-v2.png' : 'traka.png';
  }

  /* Potpisna lista: Rbr, Ime i prezime, Datum rođenja, Potpis; lokacija s adresom; potpisuje samo koordinatorica. */
  async function potpisneHtml(lista, zaWord) {
    const tr = await traka();
    const logo = zaWord ? 'logo.jpg' : await U.slikaUrl('logo.jpg'), trakaSrc = zaWord ? tr : await U.slikaUrl(tr);
    const tekst = tr === 'traka.png' ? `<div style="font-size:7pt;margin-top:4px;text-align:center">${U.esc(ZZ.DISCLAIMER)}</div>` : '';
    return lista.map((e, ix) => {
      const a = ZZ.akt(e.sifra); const n = +e.redaka || a.redaka || 15;
      const red = (l, v) => `<tr><td style="font-weight:bold;width:26%;padding:4px 0;font-family:Calibri,Arial;font-size:11pt">${l}</td><td style="border-bottom:1px solid #000;font-family:Calibri,Arial;font-size:11pt">${U.esc(v)}</td></tr>`;
      const glava = `<table style="width:100%;border-collapse:collapse"><tr><td><img src="${logo}" style="height:58px" height="58"></td><td style="text-align:right;font-size:9pt;color:#0f2f6b;font-family:Calibri,Arial">UDRUGA SINDIKATA UMIROVLJENIKA HRVATSKE DUGO SELO<br>Projekt „Zlatni puls” · SF.3.4.08.06.0086</td></tr></table>
        <p style="text-align:center;font-weight:bold;font-size:15pt;margin:16px 0 12px;font-family:Calibri,Arial">POTPISNA LISTA</p>
        <table style="width:100%;margin-bottom:12px;border-collapse:collapse">${red('Naziv aktivnosti:', (a.s === 'OST' ? '' : a.s + ' ') + (e.naziv || a.naziv))}${red('Datum:', U.hr2(e.datum))}${red('Vrijeme:', 'od ' + (e.od || '____') + ' do ' + (e.do || '____'))}${red('Lokacija:', lokacijaAdresa(e.lokacija))}${red('Voditelj aktivnosti:', e.voditelj || '')}</table>`;
      const tab = `<table style="width:100%;border-collapse:collapse;font-size:10.5pt;font-family:Calibri,Arial">
          <tr>${['Rbr', 'Ime i prezime', 'Datum rođenja', 'Potpis'].map((h, i) => `<th style="border:1px solid #000;padding:4px;background:#DCE3F3;width:${[7, 43, 20, 30][i]}%">${h}</th>`).join('')}</tr>
          ${Array.from({ length: n }, (_, i) => `<tr><td style="border:1px solid #000;padding:3px;text-align:center;height:26px">${i + 1}.</td><td style="border:1px solid #000"></td><td style="border:1px solid #000"></td><td style="border:1px solid #000"></td></tr>`).join('')}
        </table>
        <table style="width:100%;margin-top:22px"><tr><td style="width:45%"></td><td style="font-family:Calibri,Arial;font-size:11pt">Koordinatorica: Kristina Kordina<br><br>_______________________________</td></tr></table>`;
      const noga = `<div style="text-align:center;margin-top:${zaWord ? 18 : 0}px"><img src="${trakaSrc}" style="width:92%" width="620">${tekst}</div>`;
      if (zaWord) return (ix ? '<br clear="all" style="page-break-before:always">' : '') + glava + tab + noga;
      return `<div class="str" style="position:relative;min-height:270mm;padding:4mm 8mm;font-family:Calibri,Arial;font-size:11pt">${glava}${tab}
        <div style="position:absolute;bottom:4mm;left:8mm;right:8mm">${noga}</div></div>`;
    }).join('');
  }
  async function potpisneWord(lista, naziv) {
    const tr = await traka();
    const body = await potpisneHtml(lista, true);
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Potpisne liste</title>
      <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]-->
      <style>@page WordSection1{size:595.3pt 841.9pt;margin:28pt 34pt 28pt 34pt} div.WordSection1{page:WordSection1} td,th,p{font-family:Calibri}</style></head>
      <body><div class="WordSection1">${body}</div></body></html>`;
    const slike = { 'logo.jpg': 'logo.jpg' }; slike[tr] = tr;
    U.preuzmi(await DOC.wordMhtml(html, slike), naziv + '.doc');
  }

  return { init, render, st, zapisi, istina, bojaZapisa, otvoriIspis, mjZapisi, potpisneHtml, potpisneWord };
})();
