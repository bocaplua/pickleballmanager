// Android-only adapter. Shared app files remain identical to the web version.
(() => {
  if (!globalThis.RallyAndroid) return;
  if (RallyAndroid.setSystemBars) {
    const updateSystemBars = () => RallyAndroid.setSystemBars(document.body.classList.contains('dark'));
    updateSystemBars();
    new MutationObserver(updateSystemBars).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  }
  const originalClick = HTMLAnchorElement.prototype.click;
  const notify = message => {
    const toast = document.querySelector('#toast');
    if (!toast) return;
    toast.textContent = window.TourneyI18n?.t(message) || message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4200);
  };
  HTMLAnchorElement.prototype.click = function () {
    if (!this.href.startsWith('blob:') || !this.download.endsWith('.json')) {
      return originalClick.call(this);
    }
    const filename = this.download;
    // Read the actual export Blob, including the latest in-memory state.
    fetch(this.href).then(response => response.text()).then(json => {
      RallyAndroid.saveBackup(json, filename);
      notify('Chọn nơi lưu bản sao lưu JSON.');
    }).catch(() => notify('Không thể tạo bản sao lưu. Vui lòng thử lại.'));
  };
  window.addEventListener('rally-backup-result', event => {
    notify(event.detail.ok ? 'Đã lưu bản sao lưu JSON.' : event.detail.cancelled
      ? 'Đã hủy lưu bản sao lưu.' : 'Không thể lưu file. Vui lòng chọn nơi lưu khác.');
  });
})();
