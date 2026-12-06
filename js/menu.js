(function () {
  var grid = document.getElementById('menu-grid');
  var search = document.getElementById('menu-search');
  var chips = document.getElementById('chips');
  var count = document.getElementById('menu-count');
  var empty = document.getElementById('menu-empty');
  var emptyText = document.getElementById('menu-empty-text');
  var clearButton = document.getElementById('menu-clear');

  if (!grid || !search || !chips || !count || !empty || !emptyText || !clearButton) return;

  var dishes = [
    {
      name: 'Paneer Laccha',
      description: 'Soft paneer strips in a rich North Indian gravy.',
      category: 'Indian',
      image: 'assets/images/paneer-laccha.jpg',
      imageAlt: 'Paneer curry served with naan',
      author: 'Shashank7200',
      source: 'https://commons.wikimedia.org/wiki/File:Shahi_Paneer_%26_Butter_Naan.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
    },
    {
      name: 'Veg Lababdar',
      description: 'Mixed vegetables in a creamy tomato gravy.',
      category: 'Indian',
      image: 'assets/images/veg-lababdar.jpg',
      imageAlt: 'Mixed vegetable curry',
      author: 'Dolon Prova',
      source: 'https://commons.wikimedia.org/wiki/File:Mixed_vegetable_curry_1.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
    },
    {
      name: 'Dum Biryani Veg',
      description: 'Slow-cooked rice and vegetables, best with jeera rice.',
      category: 'Rice & Biryani',
      image: 'assets/images/dum-biryani.jpg',
      imageAlt: 'Vegetable biryani',
      author: 'Phadke09',
      source: 'https://commons.wikimedia.org/wiki/File:Vegetable_Biryani_IMG_001.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
    },
    {
      name: 'Blue Lagoon Mojito',
      description: 'Fizzy, citrusy and ice cold.',
      category: 'Drinks',
      image: 'assets/images/blue-lagoon.jpg',
      imageAlt: 'Blue Lagoon drink',
      author: 'John Phelan',
      source: 'https://commons.wikimedia.org/wiki/File:Blue_Lagoon_at_the_Mandarin_Oriental,_Washington_DC.jpg',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/'
    },
    {
      name: 'Cold Coffee with Ice-Cream',
      description: 'Thick, sweet and made to share.',
      category: 'Drinks',
      image: 'assets/images/cold-coffee.jpg',
      imageAlt: 'Cold coffee with ice-cream',
      author: 'Sannidhishetty',
      source: 'https://commons.wikimedia.org/wiki/File:Cold_Coffee_2026.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/'
    },
    {
      name: 'Ice-Cream with Jamun',
      description: 'Gulab jamun on a scoop of ice-cream.',
      category: 'Desserts',
      image: 'assets/images/jamun-ice-cream.jpg',
      imageAlt: 'Gulab jamun with ice-cream',
      author: 'Andy Li',
      source: 'https://commons.wikimedia.org/wiki/File:Gulab_Jamun_with_Ice_Cream_-_Worthing_Indian_Cafe_%26_Bar_2026-04-27.jpg',
      license: 'CC0',
      licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/'
    }
  ];

  var activeCategory = 'All';
  var categories = ['All'].concat(dishes.reduce(function (list, dish) {
    if (list.indexOf(dish.category) === -1) list.push(dish.category);
    return list;
  }, []));

  function normalize(value) {
    return value.toLocaleLowerCase().trim();
  }

  function buildCategoryButtons() {
    var fragment = document.createDocumentFragment();

    categories.forEach(function (category) {
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.dataset.category = category;
      button.textContent = category;
      button.setAttribute('aria-pressed', category === activeCategory ? 'true' : 'false');
      fragment.appendChild(button);
    });

    chips.replaceChildren(fragment);
  }

  function createDishCard(dish) {
    var card = document.createElement('article');
    var media = document.createElement('figure');
    var image = document.createElement('img');
    var credit = document.createElement('figcaption');
    var sourceLink = document.createElement('a');
    var licenseLink = document.createElement('a');
    var heading = document.createElement('h3');
    var description = document.createElement('p');
    var category = document.createElement('span');

    card.className = 'menu-item';
    card.dataset.category = dish.category;
    media.className = 'dish-media';
    image.src = dish.image;
    image.alt = dish.imageAlt;
    image.loading = 'lazy';
    credit.className = 'photo-credit';
    sourceLink.href = dish.source;
    sourceLink.target = '_blank';
    sourceLink.rel = 'noopener noreferrer';
    sourceLink.textContent = 'Photo: ' + dish.author;
    licenseLink.href = dish.licenseUrl;
    licenseLink.target = '_blank';
    licenseLink.rel = 'noopener noreferrer';
    licenseLink.textContent = dish.license;
    heading.textContent = dish.name;
    description.textContent = dish.description;
    category.className = 'dish-category';
    category.textContent = dish.category;

    credit.appendChild(sourceLink);
    credit.appendChild(document.createTextNode(' · '));
    credit.appendChild(licenseLink);
    media.appendChild(image);
    media.appendChild(credit);
    image.addEventListener('error', function () {
      media.remove();
    }, { once: true });

    card.appendChild(media);
    card.appendChild(category);
    card.appendChild(heading);
    card.appendChild(description);
    return card;
  }

  function render() {
    var query = normalize(search.value);
    var visibleDishes = dishes.filter(function (dish) {
      var matchesCategory = activeCategory === 'All' || dish.category === activeCategory;
      var searchable = normalize(dish.name + ' ' + dish.description + ' ' + dish.category);
      return matchesCategory && searchable.indexOf(query) !== -1;
    });
    var fragment = document.createDocumentFragment();

    visibleDishes.forEach(function (dish) {
      fragment.appendChild(createDishCard(dish));
    });

    grid.replaceChildren(fragment);
    count.textContent = 'Showing ' + visibleDishes.length + ' of ' + dishes.length +
      (dishes.length === 1 ? ' dish' : ' dishes');
    empty.hidden = visibleDishes.length > 0;
    emptyText.textContent = query
      ? 'No dishes match "' + search.value.trim() + '".'
      : 'No dishes are available in this category.';

    Array.prototype.forEach.call(chips.querySelectorAll('button'), function (button) {
      button.setAttribute('aria-pressed', button.dataset.category === activeCategory ? 'true' : 'false');
    });
  }

  chips.addEventListener('click', function (event) {
    if (!(event.target instanceof Element)) return;
    var button = event.target.closest('button[data-category]');
    if (!button) return;

    activeCategory = button.dataset.category;
    render();
  });

  search.addEventListener('input', render);
  clearButton.addEventListener('click', function () {
    activeCategory = 'All';
    search.value = '';
    render();
    search.focus();
  });

  buildCategoryButtons();
  render();
})();