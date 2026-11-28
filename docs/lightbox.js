// スクショをクリックで拡大し、左右で切り替える（← → キー・スワイプ・ボタン、Esc/背景クリックで閉じる）
(() => {
  const links = [...document.querySelectorAll(".shots a")];
  if (!links.length) return;
  const items = links.map((a) => ({ src: a.getAttribute("href"), cap: a.parentElement.querySelector("figcaption")?.textContent || "" }));
  const box = document.createElement("div");
  box.className = "lb";
  box.innerHTML = `<button class="lb-close" aria-label="閉じる">×</button>
<button class="lb-prev" aria-label="前へ">‹</button>
<figure><img alt=""><figcaption></figcaption></figure>
<button class="lb-next" aria-label="次へ">›</button>`;
  document.body.appendChild(box);
  const img = box.querySelector("img"), cap = box.querySelector("figcaption");
  let i = 0;
  const show = (n) => {
    i = (n + items.length) % items.length;
    img.src = items[i].src; img.alt = items[i].cap;
    cap.textContent = `${items[i].cap}（${i + 1} / ${items.length}）`;
  };
  const open = (n) => { show(n); box.classList.add("on"); document.body.style.overflow = "hidden"; };
  const close = () => { box.classList.remove("on"); document.body.style.overflow = ""; };
  links.forEach((a, n) => a.addEventListener("click", (e) => { e.preventDefault(); open(n); }));
  box.querySelector(".lb-prev").onclick = (e) => { e.stopPropagation(); show(i - 1); };
  box.querySelector(".lb-next").onclick = (e) => { e.stopPropagation(); show(i + 1); };
  box.querySelector(".lb-close").onclick = close;
  box.addEventListener("click", (e) => { if (e.target === box || e.target.tagName === "FIGURE") close(); });
  document.addEventListener("keydown", (e) => {
    if (!box.classList.contains("on")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(i - 1);
    else if (e.key === "ArrowRight") show(i + 1);
  });
  let x0 = null;
  box.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener("touchend", (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1));
  });
})();
