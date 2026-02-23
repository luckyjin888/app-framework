// 文档库本地扩展：转入定稿记录 + 用户新帖 + 自定义类别（localStorage）
window.docLibLocal = (function () {
  var KEY_PROMOTED = 'docLib_promotedToFinal';
  var KEY_POSTS = 'docLib_userPosts';
  var KEY_CUSTOM_CATEGORIES = 'docLib_customCategories';

  function getCustomCategories() {
    try {
      var raw = localStorage.getItem(KEY_CUSTOM_CATEGORIES);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }
  function addCustomCategory(cat) {
    var c = (cat || '').trim();
    if (!c) return false;
    var arr = getCustomCategories();
    if (arr.indexOf(c) !== -1) return true;
    arr.push(c);
    try { localStorage.setItem(KEY_CUSTOM_CATEGORIES, JSON.stringify(arr)); } catch (e) { return false; }
    return true;
  }

  function getPromoted() {
    try {
      var raw = localStorage.getItem(KEY_PROMOTED);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }
  function setPromoted(hrefs) {
    try { localStorage.setItem(KEY_PROMOTED, JSON.stringify(hrefs)); } catch (e) {}
  }
  function addPromoted(href) {
    var arr = getPromoted();
    if (arr.indexOf(href) === -1) { arr.push(href); setPromoted(arr); }
  }
  function removePromoted(href) {
    setPromoted(getPromoted().filter(function (h) { return h !== href; }));
  }

  function getUserPosts() {
    try {
      var raw = localStorage.getItem(KEY_POSTS);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }
  function saveUserPosts(posts) {
    try { localStorage.setItem(KEY_POSTS, JSON.stringify(posts)); } catch (e) {}
  }
  function addUserPost(post) {
    var posts = getUserPosts();
    post.id = post.id || 'local-' + Date.now();
    post.href = post.href || '查看帖.html?id=' + post.id;
    post.date = post.date || new Date().toISOString().slice(0, 10);
    post.category = post.category || '其他';
    post.status = post.status || '讨论中';
    posts.push(post);
    saveUserPosts(posts);
    return post.id;
  }

  return {
    getPromoted: getPromoted,
    addPromoted: addPromoted,
    removePromoted: removePromoted,
    getUserPosts: getUserPosts,
    saveUserPosts: saveUserPosts,
    addUserPost: addUserPost,
    getCustomCategories: getCustomCategories,
    addCustomCategory: addCustomCategory
  };
})();
