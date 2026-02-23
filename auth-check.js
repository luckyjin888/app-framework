/**
 * 受保护页登录校验：未登录则跳转登录页，并带上 redirect 以便登录后返回
 * 使用方式：在需要登录的页面底部引入 <script src="auth-check.js"></script>
 */
(function () {
  var apiBase = window.APP_AUTH_API || '';
  var token = localStorage.getItem('app_token');
  if (!token) {
    var redirect = encodeURIComponent(location.pathname + location.search);
    location.replace(location.origin + '/login.html?redirect=' + redirect);
    return;
  }
  fetch(apiBase + '/api/me', {
    headers: { 'Authorization': 'Bearer ' + token }
  })
    .then(function (r) {
      if (r.status === 401) {
        localStorage.removeItem('app_token');
        var redirect = encodeURIComponent(location.pathname + location.search);
        location.replace(location.origin + '/login.html?redirect=' + redirect);
      }
    })
    .catch(function () {
      // 网络错误（如无后端）：不强制跳转，允许继续浏览
    });
})();
