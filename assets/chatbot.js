(() => {
  if (document.getElementById('muse-chat-root')) return;

  const styles = `
    #muse-chat-root{position:fixed;right:22px;bottom:22px;z-index:80;font-family:inherit;color:#241719}
    #muse-chat-toggle{width:60px;height:60px;border:0;border-radius:50%;background:#7e0f31;color:#fff;box-shadow:0 8px 28px #34131d33;cursor:pointer;font-size:25px}
    #muse-chat-panel{position:absolute;right:0;bottom:72px;width:min(390px,calc(100vw - 28px));height:min(570px,calc(100dvh - 115px));background:#fff;border:1px solid #eadde0;border-radius:20px;box-shadow:0 18px 55px #34131d2b;display:none;overflow:hidden;flex-direction:column}
    #muse-chat-panel.open{display:flex}
    .mc-head{padding:17px 18px;background:#7e0f31;color:#fff;display:flex;align-items:center;justify-content:space-between}
    .mc-head strong{display:block;font-size:16px}.mc-head small{display:block;margin-top:3px;opacity:.8;font-size:12px}
    .mc-close{border:0;background:transparent;color:#fff;font-size:24px;cursor:pointer;width:40px;height:40px}
    .mc-note{padding:9px 14px;background:#fbf5f1;font-size:11px;color:#705c60;line-height:1.45}
    #muse-chat-messages{padding:14px;flex:1;overflow:auto;display:flex;flex-direction:column;gap:10px;background:#fffdfa}
    .mc-msg{max-width:88%;padding:10px 12px;border-radius:14px;font-size:13px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
    .mc-msg.bot{align-self:flex-start;background:#f4ece8}.mc-msg.user{align-self:flex-end;background:#7e0f31;color:#fff}
    .mc-results{display:flex;flex-direction:column;gap:6px;margin-top:9px}.mc-results a{display:block;padding:8px 10px;border-radius:10px;background:#fff;border:1px solid #eadde0;color:#7e0f31;text-decoration:none;font-size:12px;font-weight:700}
    .mc-msg a{color:#7e0f31;font-weight:700;text-decoration:underline}.mc-msg.user a{color:#fff}
    .mc-suggestions{display:flex;gap:7px;overflow:auto;padding:0 12px 10px;background:#fffdfa}
    .mc-suggestions button{white-space:nowrap;border:1px solid #eadde0;background:#fff;border-radius:999px;padding:7px 10px;color:#6e2638;font-size:11px;cursor:pointer}
    .mc-form{border-top:1px solid #eee4e4;display:flex;gap:8px;padding:11px;background:#fff}
    #muse-chat-input{min-width:0;flex:1;border:1px solid #ddd0d2;border-radius:999px;padding:11px 14px;font:inherit;font-size:13px;outline:none}
    #muse-chat-input:focus{border-color:#7e0f31}.mc-send{border:0;border-radius:50%;width:42px;height:42px;background:#7e0f31;color:#fff;font-size:18px;cursor:pointer}.mc-send:disabled{opacity:.5;cursor:wait}
    @media(max-width:480px){#muse-chat-root{right:14px;bottom:14px}#muse-chat-panel{right:-4px;bottom:68px;height:min(570px,calc(100dvh - 100px))}}
  `;
  document.head.append(Object.assign(document.createElement('style'), { textContent: styles }));

  const root = document.createElement('div');
  root.id = 'muse-chat-root';
  root.innerHTML = `
    <section id="muse-chat-panel" aria-label="Trợ lý thời trang" aria-hidden="true">
      <header class="mc-head"><div><strong>MIRA FIT Stylist</strong><small>Trợ lý gợi ý trang phục</small></div><button class="mc-close" type="button" aria-label="Đóng chat">×</button></header>
      <div class="mc-note">Gợi ý dựa trên sản phẩm mẫu của shop. AI có thể trả lời chưa chính xác; hãy kiểm tra thông tin trên trang sản phẩm.</div>
      <div id="muse-chat-messages" aria-live="polite"></div>
      <div class="mc-suggestions"><button type="button">Đồ công sở dưới 700k</button><button type="button">Set đi chơi cuối tuần</button><button type="button">Phối đồ màu trung tính</button></div>
      <form class="mc-form"><input id="muse-chat-input" maxlength="500" placeholder="Bạn đang tìm trang phục nào?" autocomplete="off" aria-label="Nhập câu hỏi"><button class="mc-send" type="submit" aria-label="Gửi">➤</button></form>
    </section>
    <button id="muse-chat-toggle" type="button" aria-label="Mở trợ lý thời trang" aria-expanded="false">✦</button>`;
  document.body.append(root);

  const panel = root.querySelector('#muse-chat-panel');
  const toggle = root.querySelector('#muse-chat-toggle');
  const close = root.querySelector('.mc-close');
  const messagesEl = root.querySelector('#muse-chat-messages');
  const form = root.querySelector('.mc-form');
  const input = root.querySelector('#muse-chat-input');
  const send = root.querySelector('.mc-send');
  const history = [];
  const escapeHTML = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const addMessage = (text, role) => {
    const node = document.createElement('div');
    node.className = `mc-msg ${role}`;
    node.textContent = text;
    messagesEl.append(node);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return node;
  };
  const openPanel = open => {
    panel.classList.toggle('open', open);
    panel.setAttribute('aria-hidden', String(!open));
    toggle.setAttribute('aria-expanded', String(open));
    if (open) input.focus();
  };
  toggle.addEventListener('click', () => openPanel(!panel.classList.contains('open')));
  close.addEventListener('click', () => openPanel(false));
  addMessage('Chào bạn! Bạn cho mình biết dịp mặc, phong cách hoặc ngân sách nhé. Mình sẽ tìm gợi ý trong bộ sưu tập MIRA FIT.', 'bot');

  const catalog = () => (window.PRODUCTS || []).slice(0, 60).map(p => ({
    id: p.id, name: p.name, price: p.price, category: p.cat,
    occasions: p.occ, colors: p.colors, sizes: p.sizes, description: p.desc,
    url: `../chi-tiet-san-pham/ChiTietSanPham.html?id=${encodeURIComponent(p.id)}`
  }));

  async function submitMessage(text) {
    const question = text.trim();
    if (!question || send.disabled) return;
    addMessage(question, 'user');
    input.value = '';
    send.disabled = true;
    const pending = addMessage('Mình đang chọn đồ hợp với bạn…', 'bot');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: question, history: history.slice(-8), products: catalog() })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || (response.status === 429 ? 'Bạn hỏi hơi nhanh rồi, đợi một chút rồi thử lại nhé.' : 'Không kết nối được trợ lý.'));
      if (!data.reply) throw new Error('AI chưa trả lời được. Bạn thử hỏi lại nhé.');
      pending.textContent = data.reply;
      const matches = catalog().filter(product => product.name && data.reply.includes(product.name)).slice(0, 3);
      if (matches.length) {
        const links = document.createElement('div');
        links.className = 'mc-results';
        matches.forEach(product => {
          const link = document.createElement('a');
          link.href = product.url;
          link.textContent = `Xem ${product.name} · ${Number(product.price).toLocaleString('vi-VN')}₫`;
          links.append(link);
        });
        pending.append(links);
      }
      history.push({ role: 'user', content: question }, { role: 'assistant', content: data.reply });
    } catch (error) {
      pending.textContent = error.message.includes('Failed to fetch')
        ? 'Chưa kết nối được AI. Hãy kiểm tra Internet hoặc thử lại sau nhé.'
        : error.message;
    } finally {
      send.disabled = false;
      messagesEl.scrollTop = messagesEl.scrollHeight;
      input.focus();
    }
  }
  form.addEventListener('submit', event => { event.preventDefault(); submitMessage(input.value); });
  root.querySelectorAll('.mc-suggestions button').forEach(button => button.addEventListener('click', () => submitMessage(button.textContent)));
})();
