const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
const years = Object.keys(observations);
const ppm = n => (n / 100).toFixed(2);
const stats = {};
for (const year of years) {
  const row = observations[year];
  const high = Math.max(...row), low = Math.min(...row);
  stats[year] = {
    peak: months[row.indexOf(high)], low: months[row.indexOf(low)],
    change: row[11] - row[0], span: high - low, wide: high - low > 600
  };
}
const clues = {
  peak: s => s.peak + " has the highest value.",
  change: s => "December is " + ppm(s.change) + " ppm above January.",
  wide: s => "The range is " + (s.wide ? "over" : "at most") + " 6 ppm.",
  low: s => s.low + " has the lowest value.",
  span: s => "The range is exactly " + ppm(s.span) + " ppm."
};
function matches(target, keys) {
  return years.filter(y => keys.every(k => stats[y][k] === stats[target][k]));
}

const main = document.querySelector("main");
const byId = id => document.getElementById(id);
let target, keys, pair, attempts, guided, writer;
const letter = i => "AB"[i];
const count = n => n + (n === 1 ? " year" : " years");
const sentence = () => keys.map(k => clues[k](stats[target])).join(" ");
const action = (id, label) => '<button class="primary" id="' + id + '">' + label + '</button>';

function screen(title, role, content, side = "") {
  byId("start").textContent = guided && !attempts.length ? "Pair mode" : "Restart";
  main.innerHTML = `<div class="intro"><div><div class="role">${role}</div>
    <h1 tabindex="-1">${title}</h1></div>${side}</div>${content}`;
  main.querySelector("h1").focus({preventScroll:true});
  window.scrollTo(0, 0);
}
function chart(year, i, label) {
  const row = observations[year], s = stats[year];
  const x = m => 38 + m * 34, y = n => 126 - n * 0.18;
  const points = row.map((v,m) => [x(m),y(v-row[0])]);
  const line = points.map(p => p.join(",")).join(" ");
  return `<section class="plot ${i ? 'b' : 'a'}">
    <h2>${label}</h2>
    <svg viewBox="0 0 444 214" role="img" aria-label="${label}, change from January in parts per million. Peak in ${s.peak}, low in ${s.low}.">
      ${[6,3,0,-3].map(n => `<path class="grid ${n===0?'zero':''}" d="M38 ${y(n * 100)}H412"/><text x="28" y="${y(n * 100)+5}" text-anchor="end">${n>0?'+':''}${n}</text>`).join("")}
      <polygon points="38,126 ${line} 412,126" fill="currentColor" opacity=".09"/>
      <polyline points="${line}" stroke="currentColor" fill="none" stroke-width="3.5" stroke-linejoin="round"/>
      ${points.map(([px,py],m)=>`<circle cx="${px}" cy="${py}" r="4.5" fill="white" stroke="currentColor" stroke-width="2.5"><title>${months[m]} · ${ppm(row[m]-row[0])} ppm from January · ${ppm(row[m])} ppm monthly mean</title></circle>
        <text x="${px}" y="205" text-anchor="middle">${months[m][0]}</text>`).join("")}
    </svg>
    <dl>${[["Peak",s.peak],["Dec − Jan","+"+ppm(s.change)],["Range",ppm(s.span)]].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
  </section>`;
}
function graphs(list, reveal = false) {
  const label = (yr,i) => reveal && list.length === 1 ? yr : "Graph " + letter(i) + (reveal ? " · " + yr : "");
  return `<div class="meta"><span>CO₂ change from January (ppm)</span></div>
    <div class="plots">${list.map((yr,i)=>chart(yr,i,label(yr,i))).join("")}</div>
    <details><summary>Monthly values &amp; calculations</summary>
    <table><caption>Monthly mean CO₂ (ppm)</caption>
    <thead><tr><th scope="col">Month</th>${list.map((yr,i)=>`<th scope="col">${reveal ? yr : 'Graph '+letter(i)}</th>`).join("")}</tr></thead>
    <tbody>${months.map((m,j)=>`<tr><th scope="row">${m}</th>${list.map(yr=>`<td>${ppm(observations[yr][j])}</td>`).join("")}</tr>`).join("")}</tbody></table>
    <p>Each point is the monthly mean minus January’s mean. The range is the highest monthly mean minus the lowest.</p>
    ${list.map((yr,i)=>{
      const row = observations[yr];
      return `<p><b>${reveal ? yr : 'Graph '+letter(i)}</b> · December minus January is ${ppm(row[11])} − ${ppm(row[0])} = ${ppm(stats[yr].change)} ppm. Range is ${ppm(Math.max(...row))} − ${ppm(Math.min(...row))} = ${ppm(stats[yr].span)} ppm.</p>`;
    }).join("")}</details>`;
}

function read() {
  screen("Which graph fits?", guided ? "Try a round" : "Reader · Player "+(3-writer),
    graphs(pair) + `<div class="choices">
      <button id="one">Graph A</button><button id="two">Graph B</button><button id="both">Both fit</button>
    </div><p id="feedback" role="status"></p>`, '<blockquote>'+sentence()+'</blockquote>');
  const valid = matches(target, keys);
  function check(pick) {
    const other = pair.find(y => y!==target);
    const miss = keys.find(k=>stats[other][k]!==stats[target][k]);
    if (miss && pick !== target) {
      const feedback = byId("feedback");
      feedback.textContent = "Graph " + letter(pair.indexOf(other)) + " does not fit. " +
        clues[miss](stats[other]) + " The clue says “" + clues[miss](stats[target]) + "” Try again.";
      feedback.scrollIntoView({block:"nearest"});
      return;
    }
    let label = pick ? "Graph "+letter(pair.indexOf(pick)) : "Both";
    // Pair mode redraws both slots after a revision.
    if (!guided && valid.length > 1) label += " ("+(pick || pair.join(", "))+")";
    attempts.push({keys:[...keys], n:valid.length, pick:label});
    if (valid.length===1) return finish();
    const example = valid.find(y => y!==target);
    const title = miss ? "Another year fits." : "Both fit.";
    const note = miss ? "Your pick fits. We replaced Graph "+letter(pair.indexOf(other))+" with another year that fits too." :
      "Either choice works. What would tell these years apart?";
    screen(title,"Check all 26 years",
      `<p>${note} <b>${count(valid.length)} match the clues.</b></p>` +
      graphs(miss ? pair.map(y=>y===other ? example : y) : pair,true) +
      `<div class="end">${action("revise",guided ? "Revise clues" : "Pass back to the writer")}</div>`,
      '<blockquote>'+sentence()+'</blockquote>');
    byId("revise").onclick = () => edit(true);
  }
  byId("one").onclick = () => check(pair[0]);
  byId("two").onclick = () => check(pair[1]);
  byId("both").onclick = () => check(null);
}

function choosePair() {
  const pool = matches(target,keys).filter(y=>y!==target);
  const others = pool.length ? pool : years.filter(y=>y!==target);
  const other = others[Math.floor(Math.random()*others.length)];
  pair = Math.random()<0.5 ? [other,target] : [target,other];
}
function edit(revising) {
  const options = years.map((yr,i)=>`<option value="${i}" ${yr===target?'selected':''}>Record ${i+1}</option>`).join("");
  screen(revising ? "Refine the clues" : "Pick a record", (guided ? "Your record · "+target : "Writer · Player "+writer),
    `<div class="editor"><div>
    ${revising ? "" : '<label>Secret graph <select id="record">'+options+'</select></label>'}
    <div id="preview"></div></div>
    <div><fieldset><legend>Choose true statements</legend>
    ${Object.keys(clues).map(k=>`<label><input type="checkbox" value="${k}" ${keys.includes(k)?"checked":""}><span></span></label>`).join("")}
    </fieldset><div id="counter" role="status"></div>
    ${action("send", guided ? "Try again" : "Hide & pass")}</div></div>`,
    "<p>Test each clue against all 26 years. Aim for one match.</p>");
  const boxes = [...main.querySelectorAll('input')];
  function update() {
    keys = boxes.filter(b=>b.checked).map(b=>b.value);
    const valid = matches(target,keys);
    byId("counter").innerHTML = `<b>${valid.length} of 26</b> years`+
      (revising ? " · Previously "+attempts.at(-1).n : "")+
      (!keys.length ? "<p>Pick at least one clue.</p>" :
       valid.length===1 ? "<p>Only your record fits.</p>" : "<p>Another graph fits. Send it or add a clue.</p>");
    byId("send").disabled = !keys.length;
  }
  function preview() {
    byId("preview").innerHTML = graphs([target], revising);
    boxes.forEach(b=>b.nextElementSibling.textContent=clues[b.value](stats[target]));
    update();
  }
  boxes.forEach(b=>b.onchange=update);
  if (!revising) byId("record").onchange = e => { target=years[e.target.selectedIndex]; preview(); };
  preview();
  byId("send").onclick = () => {
    if (guided) return read();
    choosePair();
    screen("Pass the device", "Writer · Player "+writer,
      `<p>Player ${3-writer}, choose a graph that fits every clue.</p>`+action("open","Show graphs"));
    byId("open").onclick = read;
  };
}
function finish() {
  const trials = attempts.map((h,i)=>`<tr><th scope="row">${i+1}</th><td>${h.keys.map(k=>clues[k](stats[target])).join(" ")}</td><td>${h.pick}</td><td>${h.n}</td></tr>`).join("");
  const audit = keys.map(k=>{
    const n = matches(target,keys.filter(other=>other!==k)).length;
    return `<li>${clues[k](stats[target])} <b>Without it, ${count(n)} ${n===1?"fits":"fit"}.</b></li>`;
  }).join("");
  const done = !guided && writer===2;
  screen("Only "+target+" fits.", guided ? "Round complete" : done ? "Both turns complete" : "First turn complete",
    `<div class="end">${action("next",guided?"Play as a pair":done?"New pair game":"Swap roles")}</div>
    <table class="trials"><caption>Round history · matches across 26 years</caption><thead><tr><th>Try</th><th>Clues</th><th>Pick</th><th>Fits</th></tr></thead><tbody>${trials}</tbody></table>
    <h2>Which clues mattered?</h2><ul>${audit}</ul>`+ graphs(pair,true),
    "<p>Discuss with your partner. Can the same change from January to December hide a different seasonal range?</p>");
  byId("next").onclick = () => begin(guided || done ? 1 : 2);
}
function begin(turn) {
  guided=false; writer=turn; attempts=[]; keys=[];
  target=years[Math.floor(Math.random()*years.length)];
  edit(false);
}
function tutorial() {
  guided=true; writer=1; attempts=[]; keys=["peak","change"];
  target="2017"; pair=["2020","2017"];
  read();
}
function info(title,html) {
  byId("topic").textContent=title;
  byId("body").innerHTML=html;
  byId("info").querySelector("form button").textContent=title==="Start over?"?"Cancel":"Got it";
  byId("info").showModal();
}
byId("help").onclick = () => info("How to play",
  "<p>Try the opening puzzle solo. Pick a graph that fits all the clues, or choose both. If several years fit, change the clues and try again.</p><p>In pair mode, one writer picks a secret record and clues. Pass the screen to a reader. If the clues leave room for another answer, pass it back to the writer to revise. Swap roles after a unique match.</p><p>Range means highest minus lowest. Open the monthly table for exact numbers.</p>");
byId("source").onclick = () => info("About the data",
  "<p>NOAA GML, Mauna Loa monthly mean CO₂, 2000–2025. We use all 312 values from the average column of the December 16, 2026 file. One ppm means one part per million.</p><p>During the volcanic interruption, observations from December 2022 to July 4, 2023 came from Maunakea. The source may revise monthly means.</p>");
byId("start").onclick = () => {
  if (guided && !attempts.length) return begin(1);
  info("Start over?",'<p>This clears the current game.</p><div class="choices"><button id="solo">Solo puzzle</button><button id="new">Pair mode</button></div>');
  byId("solo").onclick=()=>{byId("info").close();tutorial();};
  byId("new").onclick=()=>{byId("info").close();begin(1);};
};
tutorial();
