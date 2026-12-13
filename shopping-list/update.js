// "Check for updates" buttons (class="update-btn") on the list and the dashboard.
// The pages always load the newest files when opened, so this just asks GitHub for the
// current version number and reloads if it's newer than what's on screen.
const BUILT = 25; // keep in step with version.json
const VERSION_URL = new URL("version.json", import.meta.url);

async function check(btn) {
  if (btn.disabled) return;
  const label = btn.dataset.label || (btn.dataset.label = btn.textContent);
  const show = (text, ms) => {
    btn.textContent = text;
    if (ms) setTimeout(() => { btn.textContent = label; btn.disabled = false; }, ms);
  };
  btn.disabled = true;
  show("Checking…");
  let latest;
  try {
    const res = await fetch(`${VERSION_URL.href}?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error(res.status);
    latest = Number((await res.json()).version);
  } catch {
    return show("Couldn't check – no connection?", 4000);
  }
  if (!(latest > BUILT)) return show(`Up to date ✓ (v${BUILT})`, 4000);
  show(`Updating to v${latest}…`);
  try {
    // Refresh the saved copies too, so reopening later doesn't bring the old version back.
    const reg = await navigator.serviceWorker?.getRegistration();
    await Promise.race([reg?.update(), new Promise((r) => setTimeout(r, 3000))]);
    await fetch(top.location.href, { cache: "reload" }).catch(() => {});
  } catch {}
  top.location.reload();
}

document.querySelectorAll(".update-btn").forEach((b) => b.addEventListener("click", () => check(b)));
