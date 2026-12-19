// Keep the existing home components and drag behavior; translate wheel input
// into horizontal travel while the pointer is over the case gallery.
document.addEventListener('wheel', event => {
  const rail = event.target.closest?.('.work-bento');
  if (!rail || event.ctrlKey || event.metaKey) return;
  const delta = (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rail.clientWidth : 1);
  const max = rail.scrollWidth - rail.clientWidth;
  if ((delta > 0 && rail.scrollLeft < max - 1) || (delta < 0 && rail.scrollLeft > 1)) {
    event.preventDefault();
    rail.scrollLeft += delta;
  }
}, { passive: false });
