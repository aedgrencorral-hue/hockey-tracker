export function exportAsJSON(session) {
  const data = JSON.stringify(session, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hockey-session-${session.date || 'export'}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportAsCSV(session) {
  const headers = ['id','event_type','period','game_time','session_timestamp','video_timestamp','note'];
  const rows = session.events.map(e =>
    headers.map(h => JSON.stringify(e[h] ?? '')).join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hockey-session-${session.date || 'export'}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function copyAsText(session) {
  const lines = [
    `🏒 Hockey Match Summary`,
    `${session.home_team} vs ${session.away_team}`,
    `${session.date}`,
    ``,
    `--- STATS ---`,
    `Shots: ${session.stats?.shots || 0}`,
    `Shots on goal: ${session.stats?.shotsOnGoal || 0}`,
    `Goals: ${session.stats?.goals || 0}`,
    `Pass attempts: ${session.stats?.passAttempts || 0}`,
    `Completed passes: ${session.stats?.passCompleted || 0}`,
    `Hits: ${session.stats?.hits || 0}`,
    ``,
    `--- EVENTS ---`,
    ...(session.events || []).map(e =>
      `${e.event_type.toUpperCase()} — P${e.period} ${e.game_time}${e.note ? ` (${e.note})` : ''}`
    )
  ];
  navigator.clipboard.writeText(lines.join('\n')).catch(() => {});
  return lines.join('\n');
}
