// One JSON line per notable event. No other server file prints.
const line = (level, tag, msg, extra) => {
  const out = JSON.stringify({ t: new Date().toISOString(), level, tag, msg, ...extra });
  (level === 'error' ? console.error : console.log)(out);
};
export const log = {
  info: (tag, msg, extra) => line('info', tag, msg, extra),
  warn: (tag, msg, extra) => line('warn', tag, msg, extra),
  error: (tag, msg, err) => line('error', tag, msg, { error: err?.stack ?? String(err) }),
};
