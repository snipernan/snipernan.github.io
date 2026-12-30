const language = document.getElementById('language');
const translations = Array.from(document.querySelectorAll('[data-zh]'), element => ({
  element, original: Array.from(element.childNodes)
}));
const statusBar = document.getElementById('status');
const buttons = document.querySelectorAll('[data-copy]');
let chinese = false;
let timer;

language.hidden = false;
language.addEventListener('click', () => {
  chinese = !chinese;
  document.documentElement.lang = chinese ? 'zh-CN' : 'en';
  language.lang = chinese ? 'en' : 'zh-CN';
  language.textContent = chinese ? 'EN' : '中文';
  language.setAttribute('aria-label', chinese ? 'Switch to English' : '切换为中文');
  for (const p of document.querySelectorAll('#about p[lang]')) {
    p.hidden = p.lang !== document.documentElement.lang;
  }
  for (const {element, original} of translations) {
    if (chinese) element.textContent = element.dataset.zh;
    else element.replaceChildren(...original);
  }
  for (const button of buttons) {
    const email = button.dataset.copy === 'email';
    button.title = chinese ? (email ? '复制邮箱' : '复制 BibTeX') : (email ? 'Copy email address' : 'Copy BibTeX');
    button.setAttribute('aria-label', button.title);
  }
});
for (const cite of document.querySelectorAll('.cite')) {
  const citation = document.getElementById(cite.getAttribute('aria-controls'));
  cite.hidden = false;
  cite.addEventListener('click', () => {
    citation.hidden = !citation.hidden;
    cite.setAttribute('aria-expanded', String(!citation.hidden));
    if (!citation.hidden) citation.scrollIntoView({block:'nearest'});
  });
}
for (const button of buttons) {
  button.hidden = false;
  button.addEventListener('click', async () => {
    const source = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(source.textContent.trim());
      statusBar.textContent = chinese ? '已复制' : 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      statusBar.textContent = chinese ? '已选中，请手动复制' : 'Text selected. Copy it manually.';
    }
    clearTimeout(timer);
    timer = setTimeout(() => {statusBar.textContent = '';}, 2300);
  });
}
