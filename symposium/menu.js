const menu = document.querySelector('.page-menu details');
const trigger = menu.querySelector('summary');
const labels = [...menu.querySelectorAll('.menu-label')];
const compact = matchMedia('(max-width: 48rem), (max-height: 22rem)');

function setMenuMode() {
  menu.open = !compact.matches;
}

setMenuMode();
compact.addEventListener('change', setMenuMode);
menu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', event => {
    if (compact.matches && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      menu.open = false;
    }
  });
});

const triggerResize = new ResizeObserver(() => {
  document.documentElement.style.setProperty('--menu-trigger-height', `${trigger.offsetHeight}px`);
});
triggerResize.observe(trigger);

async function measureMenuLabels() {
  const { layout, prepare, setLocale } = await import('./vendor/pretext-0.0.9/layout.js');
  await document.fonts.ready;
  setLocale(document.documentElement.lang);
  const preparedLabels = new WeakMap();

  const labelResize = new ResizeObserver(entries => {
    const measurements = entries.flatMap(({ target, contentRect }) => {
      if (contentRect.width <= 0) return [];
      const style = getComputedStyle(target);
      const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const letterSpacing = Number.parseFloat(style.letterSpacing) || 0;
      const text = target.textContent;
      let cached = preparedLabels.get(target);
      if (cached?.font !== font || cached.letterSpacing !== letterSpacing || cached.text !== text) {
        cached = { font, letterSpacing, text, prepared: prepare(text, font, { letterSpacing }) };
        preparedLabels.set(target, cached);
      }
      const lineHeight = Number.parseFloat(style.lineHeight);
      const { height } = layout(cached.prepared, contentRect.width, lineHeight);
      return [{ target, height: `${Math.ceil(height)}px` }];
    });

    for (const { target, height } of measurements) {
      if (target.style.getPropertyValue('--measured-label-height') !== height) {
        target.style.setProperty('--measured-label-height', height);
      }
    }
  });
  labels.forEach(label => labelResize.observe(label));
}

measureMenuLabels().catch(error => console.warn('Menu text measurement is unavailable.', error));
