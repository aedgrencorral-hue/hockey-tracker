import { useMemo } from 'react';

function fmtTime(secs) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function computeShifts(events) {
  const sorted = [...events].sort((a, b) => a.session_timestamp - b.session_timestamp);
  const shifts = [];
  let currentStart = null;
  for (const e of sorted) {
    if (e.event_type === 'toi_start') {
      currentStart = e;
    } else if (e.event_type === 'toi_stop' && currentStart) {
      shifts.push({
        start: currentStart.session_timestamp,
        end: e.session_timestamp,
        duration: Math.max(0, e.session_timestamp - currentStart.session_timestamp - (e.paused_seconds || 0)),
        pausedSeconds: e.paused_seconds || 0,
        period: currentStart.period,
      });
      currentStart = null;
    }
  }
  return shifts;
}

function generateAnalysis(stats, shifts, events) {
  const numShifts = shifts.length;
  const totalTOI = shifts.reduce((s, sh) => s + sh.duration, 0);
  const avgShift = numShifts > 0 ? Math.round(totalTOI / numShifts) : 0;
  const totalActions = stats.shots + stats.passAttempts + stats.hits;
  const actionsPerShift = numShifts > 0 ? totalActions / numShifts : 0;
  const passAcc = stats.passAttempts > 0 ? Math.round((stats.passCompleted / stats.passAttempts) * 100) : null;
  const shotAcc = stats.shots > 0 ? Math.round((stats.shotsOnGoal / stats.shots) * 100) : null;
  const emptyShifts = numShifts > 0
    ? shifts.filter(sh => {
        const shiftEvents = events.filter(e =>
          e.session_timestamp >= sh.start &&
          e.session_timestamp <= sh.end &&
          ['shot', 'shot_on_goal', 'goal', 'pass_attempt', 'pass_completed', 'hit'].includes(e.event_type)
        );
        return shiftEvents.length === 0;
      }).length
    : 0;

  const analysis = [];
  const focus = [];

  // --- Actions/shift ---
  if (numShifts > 0) {
    if (actionsPerShift >= 2.0) {
      analysis.push({ color: '#16a34a', icon: '🔥', title: 'Hög aktivitetsnivå', text: `${actionsPerShift.toFixed(1)} aktioner per byte – över riktmärket på 1.5–2.0. Du är konstant aktiv när du är på isen. Håll det.` });
    } else if (actionsPerShift >= 1.5) {
      analysis.push({ color: '#16a34a', icon: '✅', title: 'Bra aktivitetsnivå', text: `${actionsPerShift.toFixed(1)} aktioner per byte ligger inom riktmärket på 1.5–2.0. Sikta på att kliva över 2.0 i nästa match.` });
    } else if (actionsPerShift >= 1.0) {
      analysis.push({ color: '#f59e0b', icon: '📊', title: 'Aktioner per byte under riktmärket', text: `${actionsPerShift.toFixed(1)} aktioner per byte är en bra start men fortfarande under målet på 1.5–2.0.${emptyShifts > 0 ? ` ${emptyShifts} av ${numShifts} byten saknar registrerade aktioner – sikta på att göra något aktivt varje gång du är på isen.` : ''}` });
      focus.push({ title: 'Aktivera varje byte', text: `Minst 1 konkret handling per byte – pass, skott eller tackling. Inga tombyten${emptyShifts > 0 ? ` (${emptyShifts} st denna match)` : ''}.` });
    } else {
      analysis.push({ color: '#ef4444', icon: '⚠️', title: 'Låg aktivitet per byte', text: `${actionsPerShift.toFixed(1)} aktioner per byte är under förväntat. Riktmärket är 1.5–2.0. Fokusera på att ta minst en aktiv handling varje gång du hoppar över sargen.` });
      focus.push({ title: 'Aktivera varje byte', text: `Minst 1 konkret handling per byte. Du hade ${emptyShifts > 0 ? `${emptyShifts} tombyten` : 'låg aktivitet'} denna match – ändra det direkt.` });
    }
  }

  // --- Passningskvalitet ---
  if (passAcc === null) {
    analysis.push({ color: '#94a3b8', icon: '🔄', title: 'Inga passningar registrerade', text: 'Inga passningsförsök loggades under matchen. Om passningar gjordes, se till att de taggas nästa gång.' });
  } else if (passAcc >= 80) {
    analysis.push({ color: '#16a34a', icon: '✅', title: 'Stark passningsprecision', text: `${passAcc}% passningsprecision totalt – det är en hög nivå. Passningsspelet fungerar bra. Behåll kvaliteten när tempot ökar i pressade lägen.` });
  } else if (passAcc >= 65) {
    analysis.push({ color: '#f59e0b', icon: '🔄', title: 'Godkänd passningsprecision', text: `${passAcc}% av passningarna gick fram – det är okej men det finns utrymme att klättra mot 75–80%. Välj säkrare passningsalternativ i pressade lägen.` });
    focus.push({ title: 'Förbättra passningsprecisionen', text: `${passAcc}% är ett godkänt resultat men sikta på 75%+. Välj det enklare alternativet när du är pressad.` });
  } else {
    analysis.push({ color: '#ef4444', icon: '🎯', title: 'Passningsprecision behöver höjas', text: `${passAcc}% av passningarna gick fram – för låg nivå. Prioritera säkra passningsval framför riskfyllda alternativ, och bygg upp procenten match för match.` });
    focus.push({ title: 'Säkrare passningsval', text: `${passAcc}% är för lågt. Välj alltid det säkraste alternativet – en lyckad kort passning är bättre än ett riskabelt försök.` });
  }

  // --- Offensivt hot ---
  if (stats.shots === 0) {
    analysis.push({ color: '#ef4444', icon: '🏒', title: 'Inget offensivt hot registrerat', text: 'Inga skott loggades under matchen. Sök aktivt avslutningslägen och tveka inte att avsluta när läget uppstår.' });
    focus.push({ title: 'Skapa skottlägen', text: 'Sikta på minst 2 skott per match. Rör dig mot hål framför mål och ta beslutet att avsluta.' });
  } else if (stats.shotsOnGoal === 0) {
    analysis.push({ color: '#ef4444', icon: '🏒', title: 'Skott men inga på mål', text: `${stats.shots} skott registrerades men inga träffade mål. Fokusera på skottkvalitet – välj rätt läge framför att skjuta i en dålig vinkel.` });
    focus.push({ title: 'Skott på mål varje period', text: 'Minst 1 skott på mål per period. Prioritera skottvinkel och timing framför antal skott.' });
  } else if (shotAcc >= 60) {
    analysis.push({ color: '#16a34a', icon: '🏒', title: 'Effektivt skottspel', text: `${stats.shotsOnGoal} av ${stats.shots} skott på mål (${shotAcc}%) – hög träffsäkerhet. Du väljer rätt lägen och avslutar med kvalitet.` });
  } else {
    analysis.push({ color: '#f59e0b', icon: '🏒', title: 'Offensivt hot behöver öka', text: `${stats.shotsOnGoal} av ${stats.shots} skott nådde mål (${shotAcc}%). Sök aktivt avslutningslägen och välj skott på mål framför passvarianten när läget är rätt.` });
    if (!focus.some(f => f.title.includes('mål'))) {
      focus.push({ title: 'Skott på mål varje period', text: `${shotAcc}% av skotten var på mål. Välj bättre lägen och ta beslutet att avsluta istället för att passa.` });
    }
  }

  // --- Tacklingar som fokusområde om lågt ---
  if (stats.hits === 0 && numShifts >= 5) {
    focus.push({ title: 'Var fysisk i det defensiva spelet', text: 'Inga tacklingar registrerades. Var beredd att möta motspelare med styrka längs sargen och i hörnen.' });
  }

  // Håll focus på max 3
  const focusFinal = focus.slice(0, 3);

  // --- Sammanfattning ---
  const parts = [];
  if (numShifts > 0) {
    parts.push(`Du spelade ${numShifts} byten med ett snitt på ${avgShift} sekunder och totalt ${fmtTime(totalTOI)} istid.`);
  }
  if (passAcc !== null) {
    parts.push(passAcc >= 75
      ? `Passningsprecisionen på ${passAcc}% är en styrka att bygga vidare på.`
      : `Passningsprecisionen på ${passAcc}% har förbättringspotential.`);
  }
  if (stats.shots > 0) {
    parts.push(shotAcc >= 50
      ? `${stats.shotsOnGoal} av ${stats.shots} skott nådde mål – bra skottval.`
      : `Av ${stats.shots} skott gick ${stats.shotsOnGoal} på mål – fokusera på bättre avslutningslägen.`);
  }
  if (actionsPerShift > 0) {
    parts.push(actionsPerShift >= 1.5
      ? `Aktivitetsnivån på ${actionsPerShift.toFixed(1)} aktioner per byte är bra.`
      : `Nästa steg är att öka aktivitetsnivån till minst 1.5 aktioner per byte.`);
  }
  const summary = parts.join(' ');

  return { analysis: analysis.slice(0, 3), focus: focusFinal, summary };
}

function computePeriodPassStats(events, period) {
  const pe = events.filter(e => e.period === period);
  const passAttempts = pe.filter(e => ['pass_attempt', 'pass_completed'].includes(e.event_type)).length;
  const passCompleted = pe.filter(e => e.event_type === 'pass_completed').length;
  return { passAttempts, passCompleted };
}

// SVG Donut Chart
function DonutChart({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const R = 54, CX = 72, CY = 72;
  const C = 2 * Math.PI * R;
  let cumulative = 0;
  const segments = data.map(d => {
    const len = total > 0 ? (d.value / total) * C : 0;
    const seg = { ...d, len, offset: C - cumulative };
    cumulative += len;
    return seg;
  });

  return (
    <svg viewBox="0 0 144 144" className="w-full max-w-[144px]">
      {total === 0 ? (
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#e5e7eb" strokeWidth="22" />
      ) : (
        segments.map((seg, i) => (
          <circle
            key={i}
            cx={CX} cy={CY} r={R}
            fill="none"
            stroke={seg.color}
            strokeWidth="22"
            strokeDasharray={`${seg.len} ${C - seg.len}`}
            strokeDashoffset={seg.offset}
            style={{ transform: 'rotate(-90deg)', transformOrigin: `${CX}px ${CY}px` }}
          />
        ))
      )}
      <text x={CX} y={CY + 5} textAnchor="middle" fontSize="18" fill="#111827" fontWeight="900">{total}</text>
      <text x={CX} y={CY + 18} textAnchor="middle" fontSize="9" fill="#9ca3af">actions</text>
    </svg>
  );
}

// SVG Bar Chart (TOI per period)
function BarChart({ data }) {
  const maxVal = Math.max(...data.map(d => d.value), 1);
  const W = 220, H = 110, barW = 44, gap = 18, padL = 28, padB = 22;
  const chartH = H - padB;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      <text x={2} y={10} fontSize="8" fill="#9ca3af">sek</text>
      {data.map((d, i) => {
        const barH = maxVal > 0 ? Math.max((d.value / maxVal) * chartH, d.value > 0 ? 3 : 0) : 0;
        const x = padL + i * (barW + gap);
        const y = chartH - barH;
        return (
          <g key={i}>
            <rect x={x} y={y} width={barW} height={barH} rx="5" fill={d.color} opacity="0.9" />
            <text x={x + barW / 2} y={chartH + 14} textAnchor="middle" fontSize="11" fill="#374151" fontWeight="700">{d.label}</text>
            {d.value > 0 && (
              <text x={x + barW / 2} y={y - 4} textAnchor="middle" fontSize="9" fill="#374151">{fmtTime(d.value)}</text>
            )}
          </g>
        );
      })}
      <line x1={padL - 4} y1={chartH} x2={W} y2={chartH} stroke="#e5e7eb" strokeWidth="1" />
    </svg>
  );
}

// SVG Line Chart (pass% per period)
function LineChart({ data }) {
  const W = 280, H = 110, padL = 32, padR = 12, padB = 22, padT = 16;
  const chartW = W - padL - padR;
  const chartH = H - padB - padT;

  if (data.length < 2) {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        <text x={W / 2} y={H / 2} textAnchor="middle" fontSize="11" fill="#9ca3af">
          Behöver data från minst 2 perioder
        </text>
      </svg>
    );
  }

  const points = data.map((d, i) => ({
    x: padL + (i / (data.length - 1)) * chartW,
    y: padT + chartH - (d.value / 100) * chartH,
    ...d,
  }));

  const polyline = points.map(p => `${p.x},${p.y}`).join(' ');
  const areaPoints = [
    `${points[0].x},${padT + chartH}`,
    ...points.map(p => `${p.x},${p.y}`),
    `${points[points.length - 1].x},${padT + chartH}`,
  ].join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {[0, 50, 100].map(pct => {
        const y = padT + chartH - (pct / 100) * chartH;
        return (
          <g key={pct}>
            <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#f3f4f6" strokeWidth="1" />
            <text x={padL - 4} y={y + 3} textAnchor="end" fontSize="8" fill="#d1d5db">{pct}%</text>
          </g>
        );
      })}
      <polygon points={areaPoints} fill="#ff5722" opacity="0.07" />
      <polyline points={polyline} fill="none" stroke="#ff5722" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="4" fill="#fff" stroke="#ff5722" strokeWidth="2" />
          <text x={p.x} y={H - 5} textAnchor="middle" fontSize="11" fill="#374151" fontWeight="700">{p.label}</text>
          <text x={p.x} y={p.y - 8} textAnchor="middle" fontSize="10" fill="#c2340c" fontWeight="800">{p.value}%</text>
        </g>
      ))}
    </svg>
  );
}

const PERIOD_COLORS = { 1: '#ff5722', 2: '#10b981', 3: '#f59e0b', 4: '#8b5cf6' };
const PERIOD_BAR_COLORS = ['#ff5722', '#10b981', '#f59e0b', '#8b5cf6'];

export default function PlayerPerformanceReport({ session, onClose }) {
  const { events = [], stats, home_team, away_team, date } = session;

  const shifts = useMemo(() => computeShifts(events), [events]);

  const totalTOI = shifts.reduce((s, sh) => s + sh.duration, 0);
  const numShifts = shifts.length;
  const avgShift = numShifts > 0 ? Math.round(totalTOI / numShifts) : 0;
  const totalActions = stats.shots + stats.passAttempts + stats.hits;
  const actionsPerShift = numShifts > 0 ? (totalActions / numShifts).toFixed(1) : '0';

  const periodTOIData = useMemo(() => {
    return [1, 2, 3, 4].map((p, i) => ({
      label: p === 4 ? 'OT' : `P${p}`,
      value: shifts.filter(sh => sh.period === p).reduce((s, sh) => s + sh.duration, 0),
      color: PERIOD_BAR_COLORS[i],
    })).filter(d => d.value > 0);
  }, [shifts]);

  const donutData = [
    { label: 'Passningar', value: stats.passAttempts, color: '#ff5722' },
    { label: 'Skott', value: stats.shots, color: '#f59e0b' },
    { label: 'Tacklingar', value: stats.hits, color: '#ef4444' },
  ].filter(d => d.value > 0);

  const lineData = useMemo(() => {
    return [1, 2, 3, 4].map(p => {
      const { passAttempts, passCompleted } = computePeriodPassStats(events, p);
      return passAttempts > 0
        ? { label: p === 4 ? 'OT' : `P${p}`, value: Math.round((passCompleted / passAttempts) * 100) }
        : null;
    }).filter(Boolean);
  }, [events]);

  const matchDuration = useMemo(() => {
    const ts = events.map(e => e.session_timestamp);
    return ts.length > 0 ? Math.max(...ts) : 3600;
  }, [events]);

  const passAcc = stats.passAttempts > 0 ? Math.round((stats.passCompleted / stats.passAttempts) * 100) : 0;
  const shotAcc = stats.shots > 0 ? Math.round((stats.shotsOnGoal / stats.shots) * 100) : 0;
  const { analysis, focus, summary } = useMemo(() => generateAnalysis(stats, shifts, events), [stats, shifts, events]);

  return (
    <>
      <style>{`
        @media print {
          body * { visibility: hidden !important; }
          #player-report, #player-report * { visibility: visible !important; }
          #player-report {
            position: fixed !important;
            top: 0 !important; left: 0 !important; right: 0 !important;
            width: 100% !important; max-width: 100% !important;
            border-radius: 0 !important; box-shadow: none !important;
            overflow: visible !important; margin: 0 !important;
          }
          .print-hidden { display: none !important; visibility: hidden !important; }
          * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          @page { size: A4; margin: 12mm; }
        }
      `}</style>

      <div
        id="player-report-modal"
        className="fixed inset-0 bg-black/60 z-50 overflow-y-auto print-hidden-overlay"
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <button
          onClick={onClose}
          aria-label="Stäng rapport"
          className="print-hidden fixed top-4 right-4 z-[60] w-11 h-11 rounded-full bg-white text-black text-xl font-black shadow-lg flex items-center justify-center active:scale-90 transition"
        >
          ✕
        </button>
        <div className="min-h-screen flex items-start justify-center p-4 py-8">
          <div
            id="player-report"
            className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
          >
            {/* Header */}
            <div className="bg-gradient-to-br from-ember-700 via-ember-600 to-orange-700 px-6 py-7 text-white">
              <div className="flex items-center gap-2 mb-1 print-hidden">
                <button
                  onClick={onClose}
                  aria-label="Tillbaka"
                  className="w-9 h-9 shrink-0 rounded-full bg-white/20 border border-white/40 text-white text-lg flex items-center justify-center active:scale-90 transition"
                >
                  ←
                </button>
                <span className="text-ember-100 text-xs font-semibold tracking-widest uppercase">Player Performance Report</span>
              </div>
              <h1 className="font-display uppercase tracking-wide text-2xl font-bold mt-1 leading-tight">
                {home_team} <span className="text-ember-100 font-light text-xl normal-case">vs</span> {away_team}
              </h1>
              <p className="text-ember-100 text-sm mt-1">{date}</p>
            </div>

            {/* KPI row */}
            <div className="grid grid-cols-4 border-b border-gray-100">
              {[
                { label: 'Istid', value: fmtTime(totalTOI) },
                { label: 'Byten', value: numShifts },
                { label: 'Snitt-byte', value: `${avgShift}s` },
                { label: 'Actions/byte', value: actionsPerShift },
              ].map(({ label, value }) => (
                <div key={label} className="text-center py-4 border-r border-gray-100 last:border-r-0">
                  <p className="text-gray-900 font-black text-lg leading-none">{value}</p>
                  <p className="text-gray-400 text-xs mt-1 leading-tight">{label}</p>
                </div>
              ))}
            </div>

            <div className="p-5 flex flex-col gap-5">

              {/* Charts row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 rounded-2xl p-4">
                  <p className="text-gray-500 font-bold text-xs mb-3 tracking-widest uppercase">Istid / Period</p>
                  {periodTOIData.length > 0
                    ? <BarChart data={periodTOIData} />
                    : <p className="text-gray-400 text-xs text-center py-6">Inga istids-events</p>
                  }
                </div>

                <div className="bg-gray-50 rounded-2xl p-4">
                  <p className="text-gray-500 font-bold text-xs mb-3 tracking-widest uppercase">Actionsfördelning</p>
                  {donutData.length > 0 ? (
                    <div className="flex flex-col items-center gap-3">
                      <DonutChart data={donutData} />
                      <div className="flex flex-col gap-1.5 w-full">
                        {donutData.map(d => (
                          <div key={d.label} className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                            <span className="text-gray-500 text-xs">{d.label}</span>
                            <span className="text-gray-900 text-xs font-bold ml-auto">{d.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-400 text-xs text-center py-6">Inga actions</p>
                  )}
                </div>
              </div>

              {/* Line chart */}
              <div className="bg-gray-50 rounded-2xl p-4">
                <p className="text-gray-500 font-bold text-xs mb-3 tracking-widest uppercase">Passningsprocent / Period</p>
                <LineChart data={lineData} />
              </div>

              {/* Stats cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-ember-50 rounded-2xl p-4 border border-ember-100">
                  <p className="text-ember-400 text-xs font-bold uppercase tracking-wide mb-2">Skott</p>
                  <p className="text-gray-900 font-black text-2xl">{stats.shots}</p>
                  <p className="text-gray-500 text-xs mt-1">{stats.shotsOnGoal} på mål</p>
                  <p className="text-ember-600 text-xs font-bold mt-0.5">{shotAcc}% träff</p>
                </div>
                <div className="bg-green-50 rounded-2xl p-4 border border-green-100">
                  <p className="text-green-400 text-xs font-bold uppercase tracking-wide mb-2">Passningar</p>
                  <p className="text-gray-900 font-black text-2xl">{stats.passCompleted}</p>
                  <p className="text-gray-500 text-xs mt-1">av {stats.passAttempts}</p>
                  <p className="text-green-600 text-xs font-bold mt-0.5">{passAcc}%</p>
                </div>
                <div className="bg-orange-50 rounded-2xl p-4 border border-orange-100">
                  <p className="text-orange-400 text-xs font-bold uppercase tracking-wide mb-2">Tacklingar</p>
                  <p className="text-gray-900 font-black text-2xl">{stats.hits}</p>
                  <p className="text-gray-500 text-xs mt-1">&nbsp;</p>
                  <p className="text-orange-600 text-xs font-bold mt-0.5">
                    {stats.penaltyMinutes > 0 ? `${stats.penaltyMinutes} min utvis.` : ' '}
                  </p>
                </div>
              </div>

              {/* Shifts visualization */}
              {shifts.length > 0 && (
                <div className="bg-gray-50 rounded-2xl p-4">
                  <p className="text-gray-500 font-bold text-xs mb-4 tracking-widest uppercase">Byten ({numShifts} st)</p>
                  <div className="flex flex-col gap-2">
                    {shifts.map((shift, i) => {
                      const startPct = matchDuration > 0 ? (shift.start / matchDuration) * 100 : 0;
                      const widthPct = matchDuration > 0 ? Math.max((shift.duration / matchDuration) * 100, 1.5) : 1.5;
                      const color = PERIOD_COLORS[shift.period] || '#8b5cf6';
                      return (
                        <div key={i} className="flex items-center gap-2">
                          <span className="text-xs text-gray-400 w-14 shrink-0 font-mono text-right">{fmtTime(shift.duration)}</span>
                          <div className="flex-1 bg-gray-200 rounded-full h-3 relative overflow-hidden">
                            <div
                              className="absolute h-full rounded-full opacity-90"
                              style={{
                                left: `${Math.min(startPct, 98)}%`,
                                width: `${widthPct}%`,
                                backgroundColor: color,
                              }}
                            />
                          </div>
                          <span className="text-xs font-bold w-6 shrink-0" style={{ color }}>P{shift.period}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex gap-4 mt-3 flex-wrap">
                    {[1, 2, 3, 4].filter(p => shifts.some(sh => sh.period === p)).map(p => (
                      <div key={p} className="flex items-center gap-1.5">
                        <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: PERIOD_COLORS[p] }} />
                        <span className="text-xs text-gray-500">{p === 4 ? 'OT' : `P${p}`}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Analys */}
              {analysis.length > 0 && (
                <div>
                  <p className="text-gray-400 font-bold text-xs mb-3 tracking-widest uppercase">Analys</p>
                  <div className="flex flex-col gap-3">
                    {analysis.map((a, i) => (
                      <div key={i} className="flex gap-3 p-4 bg-gray-50 rounded-2xl border border-gray-100" style={{ borderLeftWidth: 4, borderLeftColor: a.color }}>
                        <span className="text-xl leading-snug shrink-0">{a.icon}</span>
                        <div>
                          <p className="text-gray-900 font-bold text-sm mb-1">{a.title}</p>
                          <p className="text-gray-500 text-xs leading-relaxed">{a.text}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Fokusområden */}
              {focus.length > 0 && (
                <div>
                  <p className="text-gray-400 font-bold text-xs mb-3 tracking-widest uppercase">Fokusområden</p>
                  <div className="flex flex-col gap-3">
                    {focus.map((f, i) => (
                      <div key={i} className="p-4 rounded-2xl text-white" style={{ background: 'linear-gradient(145deg,#7a240f,#c2340c)' }}>
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-6 h-6 rounded-full bg-white text-ember-700 text-xs font-black flex items-center justify-center shrink-0">{i + 1}</div>
                          <p className="text-white font-bold text-sm">{f.title}</p>
                        </div>
                        <p className="text-ember-100 text-xs leading-relaxed pl-8">{f.text}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Sammanfattning */}
              {summary && (
                <div className="rounded-2xl p-5 text-white" style={{ background: 'linear-gradient(135deg,#7a240f,#c2340c)' }}>
                  <p className="text-ember-100 font-bold text-xs mb-2 tracking-widest uppercase">Sammanfattning</p>
                  <p className="text-white text-sm leading-relaxed">{summary}</p>
                </div>
              )}

              {/* PDF button */}
              <button
                onClick={() => window.print()}
                className="w-full py-4 bg-ember-600 text-white rounded-2xl font-black text-base active:scale-95 transition print-hidden"
              >
                Spara som PDF (A4)
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
