/**
 * 帖子回复默认昵称：已登录时用当前用户昵称填充「昵称」输入框
 * 在带讨论回复的文档页底部引入：<script src="reply-user-default.js"></script>
 */
(function () {
  var el = document.getElementById('reply-author');
  if (!el) return;
  var token = localStorage.getItem('app_token');
  if (!token) return;
  var apiBase = window.APP_AUTH_API || '';
  fetch(apiBase + '/api/me', { headers: { 'Authorization': 'Bearer ' + token } })
    .then(function (r) { return r.status === 200 ? r.json() : null; })
    .then(function (data) {
      if (data && data.ok && (data.nickname || data.username)) {
        el.value = data.nickname || data.username;
      }
    })
    .catch(function () {});
})();
