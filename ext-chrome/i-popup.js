(async function popup () {

  // 使用 popup 页作为"快捷键接收端"的消息监听器
  chrome?.runtime?.onMessage.addListener(async (request, sender, sendResponse) => {
    // console.log(`Command "${command}" triggered`, window, location.href);
    const clipText = await hl_utils.readClipboardText();
    if (request._bg && request.action === 'openGoogTl') {
      chrome.tabs.create({ url: `https://translate.google.com/?sl=zh-CN&tl=en&text=${clipText}&op=translate` });
    }
    sendResponse({ action: request.action, clipText });
    return true;
  });

  hl_utils.extControls({ mount: document.body });

})();
