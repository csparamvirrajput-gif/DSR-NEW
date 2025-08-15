// Utilities
const fmtINR = (n) => n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });

// Tabs
document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    document.querySelectorAll('.tabpane').forEach(p => p.classList.remove('active'));
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// Disclosure toggles
document.querySelectorAll('.disclosure,.more').forEach(b => {
  b.addEventListener('click', () => {
    const sel = b.dataset.target;
    const el = document.querySelector(sel);
    el.style.display = el.style.display === 'block' ? 'none' : 'block';
  });
});

// Evidence illustrative chart (simple two lines)
(function drawEvidence(){
  const svg = document.getElementById('evidenceChart');
  const w = 800, h = 320, pad = 40;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const ctxNS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs) => { const e=document.createElementNS(ctxNS, tag); for(const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  const months = Array.from({length:61}, (_,i)=>i); // 0..60
  const hdfc = months.map(m => 10*Math.pow(1+0.2742/12, m)); // base 10L units
  const uti  = months.map(m => 10*Math.pow(1+0.1599/12, m));

  const maxY = Math.max(...hdfc, ...uti);
  const x = m => pad + (w-2*pad) * (m/60);
  const y = v => h - pad - (h-2*pad) * (v/maxY);

  const grid = mk('g', {stroke:'#eaeef8','stroke-width':'1'});
  [0,0.25,0.5,0.75,1].forEach(fr => {
    const gy = y(maxY*fr);
    grid.appendChild(mk('line',{x1:pad,y1:gy,x2:w-pad,y2:gy}));
  });
  svg.appendChild(grid);

  const path = (arr, stroke, dash='') => {
    let d = `M ${x(0)} ${y(arr[0])}`;
    for(let i=1;i<arr.length;i++) d += ` L ${x(i)} ${y(arr[i])}`;
    const p = mk('path', {d, fill:'none', stroke, 'stroke-width':'3'});
    if(dash) p.setAttribute('stroke-dasharray', dash);
    svg.appendChild(p);
  };
  path(hdfc, '#356bba');
  path(uti, '#9bb5db', '6 6');

  // end points labels
  const txt = mk('text',{x:x(60)-2,y:y(hdfc[60])-6, 'font-size':'12','text-anchor':'end', fill:'#2b4d80'}); txt.textContent = '₹33,58,830'; svg.appendChild(txt);
  const txt2 = mk('text',{x:x(60)-2,y:y(uti[60])+14, 'font-size':'12','text-anchor':'end', fill:'#59739c'}); txt2.textContent = '₹20,99,436'; svg.appendChild(txt2);
})();

// SIP calculator
function calcSIP(p, rPA, years){
  const n = years*12, i = rPA/12/100;
  const fv = p * ((Math.pow(1+i,n)-1)/i) * (1+i);
  const invested = p*n;
  return {fv, invested};
}
function drawLineChart(svgId, series){
  const svg = document.getElementById(svgId);
  const w=600,h=280,pad=36;
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const ns='http://www.w3.org/2000/svg';
  const mk=(t,a)=>{const e=document.createElementNS(ns,t); for(const k in a) e.setAttribute(k,a[k]); return e;};
  while(svg.firstChild) svg.removeChild(svg.firstChild);
  const maxY = Math.max(...series);
  const x=i=> pad + (w-2*pad)*(i/(series.length-1));
  const y=v=> h-pad - (h-2*pad)*(v/maxY);
  const grid=mk('g',{stroke:'#eaeef8','stroke-width':'1'});
  [0,0.25,0.5,0.75,1].forEach(fr => grid.appendChild(mk('line',{x1:pad,y1:y(maxY*fr),x2:w-pad,y2:y(maxY*fr)})));
  svg.appendChild(grid);
  let d=`M ${x(0)} ${y(series[0])}`;
  for(let i=1;i<series.length;i++) d+=` L ${x(i)} ${y(series[i])}`;
  svg.appendChild(mk('path',{d,fill:'none',stroke:'#356bba','stroke-width':3}));
}

const sipAmount = document.getElementById('sipAmount');
const sipYears = document.getElementById('sipYears');
const sipRate = document.getElementById('sipRate');
const sipAmountVal = document.getElementById('sipAmountVal');
const sipYearsVal = document.getElementById('sipYearsVal');
const sipRateVal = document.getElementById('sipRateVal');
const sipInvested = document.getElementById('sipInvested');
const sipValue = document.getElementById('sipValue');

function renderSIP(){
  sipAmountVal.textContent = fmtINR(+sipAmount.value) + ' per month';
  sipYearsVal.textContent = sipYears.value + ' years';
  sipRateVal.textContent = sipRate.value + '% p.a.';
  const {fv, invested} = calcSIP(+sipAmount.value, +sipRate.value, +sipYears.value);
  sipInvested.textContent = fmtINR(invested);
  sipValue.textContent = fmtINR(fv);
  // series per year for chart
  const s = [];
  for(let y=0;y<=+sipYears.value;y++){
    const res = calcSIP(+sipAmount.value, +sipRate.value, y);
    s.push(res.fv);
  }
  drawLineChart('sipChart', s);
}
[sipAmount, sipYears, sipRate].forEach(el => el.addEventListener('input', renderSIP));
renderSIP();

// Goal -> SIP
const goalTarget = document.getElementById('goalTarget');
const goalTargetSlider = document.getElementById('goalTargetSlider');
const goalYears = document.getElementById('goalYears');
const goalRate = document.getElementById('goalRate');
const goalYearsVal = document.getElementById('goalYearsVal');
const goalRateVal = document.getElementById('goalRateVal');
const goalSipOut = document.getElementById('goalSipOut');
const goalLumpOut = document.getElementById('goalLumpOut');

function clampGoal(v){ return Math.min(250000000, Math.max(10000000, v)); }

goalTarget.addEventListener('input', e => {
  const v = clampGoal(Number(e.target.value||0));
  goalTarget.value = v; goalTargetSlider.value = v;
  renderGoal();
});
goalTargetSlider.addEventListener('input', e => {
  const v = clampGoal(Number(e.target.value));
  goalTarget.value = v; goalTargetSlider.value = v;
  renderGoal();
});

function renderGoal(){
  goalYearsVal.textContent = goalYears.value + ' years';
  goalRateVal.textContent = goalRate.value + '% p.a.';
  const fv = +goalTarget.value;
  const n = +goalYears.value * 12;
  const i = +goalRate.value/12/100;
  // required SIP p: fv = p * ((1+i)^n - 1)/i * (1+i)
  const p = fv / ( ((Math.pow(1+i,n)-1)/i) * (1+i) );
  // equivalent lumpsum today: pv * (1+i)^n = fv -> pv = fv / (1+i)^n
  const pv = fv / Math.pow(1+i, n);
  goalSipOut.textContent = fmtINR(p) + ' per month';
  goalLumpOut.textContent = fmtINR(pv);
  // chart (grow to goal)
  const s = [];
  for(let y=0;y<=+goalYears.value;y++){
    const ny = y*12; const val = p * ((Math.pow(1+i,ny)-1)/i) * (1+i);
    s.push(val);
  }
  drawLineChart('goalChart', s);
}
[goalYears, goalRate].forEach(el => el.addEventListener('input', renderGoal));
renderGoal();

// Step-up SIP (iterative monthly comp with annual step)
const stepStart = document.getElementById('stepStart');
const stepPct = document.getElementById('stepPct');
const stepYears = document.getElementById('stepYears');
const stepRate = document.getElementById('stepRate');
const stepStartVal = document.getElementById('stepStartVal');
const stepPctVal = document.getElementById('stepPctVal');
const stepYearsVal = document.getElementById('stepYearsVal');
const stepRateVal = document.getElementById('stepRateVal');
const stepInvested = document.getElementById('stepInvested');
const stepValue = document.getElementById('stepValue');

function calcStepUp(start, stepPct, rPA, years){
  const i = rPA/12/100;
  let monthly = start;
  let fv = 0, invested = 0;
  const months = years*12;
  for(let m=1; m<=months; m++){
    fv = (fv + monthly) * (1+i);
    invested += monthly;
    if(m%12===0) monthly *= (1+stepPct/100);
  }
  return {fv, invested};
}
function renderStep(){
  stepStartVal.textContent = fmtINR(+stepStart.value) + ' per month';
  stepPctVal.textContent = stepPct.value + '% yearly';
  stepYearsVal.textContent = stepYears.value + ' years';
  stepRateVal.textContent = stepRate.value + '% p.a.';
  const {fv, invested} = calcStepUp(+stepStart.value, +stepPct.value, +stepRate.value, +stepYears.value);
  stepInvested.textContent = fmtINR(invested);
  stepValue.textContent = fmtINR(fv);
  const s=[];
  for(let y=0;y<=+stepYears.value;y++){
    const res = calcStepUp(+stepStart.value, +stepPct.value, +stepRate.value, y);
    s.push(res.fv);
  }
  drawLineChart('stepChart', s);
}
[stepStart, stepPct, stepYears, stepRate].forEach(el => el.addEventListener('input', renderStep));
renderStep();

// Lumpsum
const lsAmount = document.getElementById('lsAmount');
const lsYears = document.getElementById('lsYears');
const lsRate = document.getElementById('lsRate');
const lsAmountVal = document.getElementById('lsAmountVal');
const lsYearsVal = document.getElementById('lsYearsVal');
const lsRateVal = document.getElementById('lsRateVal');
const lsValue = document.getElementById('lsValue');

function renderLump(){
  lsAmountVal.textContent = fmtINR(+lsAmount.value);
  lsYearsVal.textContent = lsYears.value + ' years';
  lsRateVal.textContent = lsRate.value + '% p.a.';
  const fv = (+lsAmount.value) * Math.pow(1+ +lsRate.value/100, +lsYears.value);
  lsValue.textContent = fmtINR(fv);
  const s=[];
  for(let y=0;y<=+lsYears.value;y++){
    s.push((+lsAmount.value) * Math.pow(1+ +lsRate.value/100, y));
  }
  drawLineChart('lsChart', s);
}
[lsAmount, lsYears, lsRate].forEach(el => el.addEventListener('input', renderLump));
renderLump();

// Year in footer
document.getElementById('yr').textContent = new Date().getFullYear();
