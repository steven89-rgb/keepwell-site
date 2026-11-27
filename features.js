document.querySelectorAll('[data-zoom]').forEach(function (b) {
  b.addEventListener('click', function () {
    var d = document.getElementById('zoom');
    d.querySelector('h2').textContent = b.dataset.title;
    var img = d.querySelector('img');
    img.src = b.dataset.zoom; img.alt = 'Keepwell screen: ' + b.dataset.title;
    d.showModal();
  });
});
