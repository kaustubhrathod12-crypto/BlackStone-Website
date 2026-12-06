/* Home page only. Shared script lives in main.js. */
(function () {
  /* Keep the centered brand mark visible for two seconds. */
  var loader = document.getElementById('preloader');
  if (loader) {
    window.setTimeout(function () {
      loader.classList.add('done');
    }, 2000);
  }

})();
