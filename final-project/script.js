const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)];
const money = (n) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
$("#menu")?.addEventListener("click", (e) => {
  const o = $("nav").classList.toggle("open");
  e.target.setAttribute("aria-expanded", o);
});

// Debt snowball: smallest balance first, rolling freed-up payments forward
const snow = $("#snowball");
if (snow) {
  const rows = $("#debts");
  const add = (n = "", b = "", m = "") => {
    const d = document.createElement("div");
    d.className = "row";
    d.innerHTML = `<input aria-label="Debt name" placeholder="Debt name" value="${n}"><input aria-label="Balance" type="number" min="0" placeholder="Balance" value="${b}"><input aria-label="Minimum payment" type="number" min="0" placeholder="Min/mo" value="${m}">`;
    rows.append(d);
  };
  [
    ["Credit card", 2400, 60],
    ["Car loan", 9800, 280],
    ["Student loan", 18000, 210],
  ].forEach((r) => add(...r));
  $("#addDebt").onclick = () => add();
  snow.onsubmit = (e) => {
    e.preventDefault();
    let debts = $$("#debts .row")
      .map((r) => {
        const i = r.querySelectorAll("input");
        return { n: i[0].value || "Debt", b: +i[1].value, m: +i[2].value };
      })
      .filter((d) => d.b > 0);
    const extra = +$("#extra").value || 0,
      out = $("#snowOut");
    if (!debts.length || debts.some((d) => d.m <= 0)) {
      out.innerHTML =
        '<p class="err">Enter a balance and a minimum payment for every debt.</p>';
      return;
    }
    debts.sort((a, b) => a.b - b.b);
    const order = [];
    let mo = 0;
    const rate = 0.18 / 12; // assumes ~18% APR for simplicity
    while (debts.some((d) => d.b > 0) && mo < 600) {
      mo++;
      let pool = extra + debts.reduce((s, d) => s + (d.b > 0 ? d.m : 0), 0);
      debts.forEach((d) => {
        if (d.b > 0) d.b *= 1 + rate;
      });
      for (const d of debts) {
        if (d.b <= 0) continue;
        const p = Math.min(d.b, d === debts.find((x) => x.b > 0) ? pool : d.m);
        d.b -= p;
        pool -= p;
        if (d.b <= 0.5) {
          d.b = 0;
          order.push(`${d.n} — month ${mo}`);
        }
      }
    }
    const y = Math.floor(mo / 12),
      r = mo % 12;
    out.innerHTML =
      mo >= 600
        ? '<p class="err">At this payment level the debt never clears. Raise the extra amount.</p>'
        : `<div class="out"><span>Debt-free in about</span><strong>${y ? y + " yr " : ""}${r} mo</strong><ol>${order.map((o) => `<li>${o}</li>`).join("")}</ol></div>`;
  };
}

// Zero-based budget: every dollar gets a job
const zb = $("#zero");
if (zb) {
  const f = () => {
    const inc = +$("#inc").value || 0,
      sp = $$("#zero .a").reduce((s, i) => s + (+i.value || 0), 0),
      left = inc - sp;
    $("#zeroOut").innerHTML =
      `<div class="out"><span>${left === 0 ? "Every dollar has a job" : left > 0 ? "Still unassigned" : "Over budget by"}</span><strong>${money(Math.abs(left))}</strong></div>`;
  };
  zb.oninput = f;
  f();
}

// Compound growth
const inv = $("#invest");
if (inv) {
  const f = () => {
    const m = +$("#mo").value || 0,
      y = +$("#yrs").value || 0,
      r = (+$("#ret").value || 0) / 1200;
    let v = 0;
    for (let i = 0; i < y * 12; i++) v = (v + m) * (1 + r);
    const put = m * y * 12;
    $("#invOut").innerHTML =
      `<div class="out"><span>Estimated balance in ${y} years</span><strong>${money(v)}</strong><span>You put in ${money(put)}. Growth added ${money(v - put)}.</span></div>`;
  };
  inv.oninput = f;
  f();
}

// Contact form (front-end only: connect to Formspree/Netlify/etc. to receive messages)
const cf = $("#contact");
cf?.addEventListener("submit", (e) => {
  e.preventDefault();
  const em = $("#email");
  if (!cf.checkValidity()) {
    $("#msg").innerHTML =
      '<p class="err">Please fill in your name, a valid email, and a short message.</p>';
    return;
  }
  $("#msg").innerHTML =
    "<p><strong>Thanks! Your message is ready to send.</strong> Hook this form up to your email service to receive it.</p>";
  cf.reset();
});
