import View from './view.js';
import icons from 'url:../../img/icons.svg';
import fracty from 'fracty';
// console.log(fracty);

class RecipeViews extends View {
  _parentElement = document.querySelector('.recipe');
  _errorMessage = '查询不到食谱，请重试！';
  _message = '从搜索食谱或食材开始。玩得开心！';

  //发布-订阅模式：发布方：
  addHandlerRender(handler) {
    //监听两种时间，不止有在食谱hash改变时才加载食谱，还要在存在食谱hash的网页加载完成时也加载食谱
    ['hashchange', 'load'].forEach(e => window.addEventListener(e, handler));
  }

  addHandlerUpdateServings(handler) {
    this._parentElement.addEventListener('click', function (e) {
      const btn = e.target.closest('.btn--update-servings');
      if (!btn) return;
      // console.log(btn);

      const updateTo = Number(btn.dataset.updateTo);
      if (updateTo > 0) handler(updateTo);
    });
  }

  addHandlerAddBookmark(handler) {
    this._parentElement.addEventListener('click', function (e) {
      const btn = e.target.closest('.btn--bookmark');
      if (!btn) return;
      handler();
    });
  }

  //构建html语句
  _generateMarkup() {
    return `
      <figure class="recipe__fig">
            <img src="${this._data.image}" alt="${this._data.title}" class="recipe__img" />
            <h1 class="recipe__title">
              <span>${this._data.title}</span>
            </h1>
          </figure>
  
          <div class="recipe__details">
            <div class="recipe__info">
              <svg class="recipe__info-icon">
                <use href="${icons}#icon-clock"></use>
              </svg>
              <span class="recipe__info-data recipe__info-data--minutes">${this._data.cookingTime}</span>
              <span class="recipe__info-text">分钟</span>
            </div>
            <div class="recipe__info">
              <svg class="recipe__info-icon">
                <use href="${icons}#icon-users"></use>
              </svg>
              <span class="recipe__info-data recipe__info-data--people">${this._data.servings}</span>
              <span class="recipe__info-text">份</span>
  
              <div class="recipe__info-buttons">
                <button data-update-to="${this._data.servings - 1}" class="btn--tiny btn--update-servings">
                  <svg>
                    <use href="${icons}#icon-minus-circle"></use>
                  </svg>
                </button>
                <button data-update-to="${this._data.servings + 1}" class="btn--tiny btn--update-servings">
                  <svg>
                    <use href="${icons}#icon-plus-circle"></use>
                  </svg>
                </button>
              </div>
            </div>
  
            <div class="recipe__user-generated ${this._data.key ? '' : 'hideen'}">
              <svg>
                <use href="${icons}#icon-user"></use>
              </svg>
            </div>
            <button class="btn--round btn--bookmark">
              <svg class="">
                <use href="${icons}#icon-bookmark${this._data.bookmarked ? '-fill' : ''}"></use>
              </svg>
            </button>
          </div>
  
          <div class="recipe__ingredients">
            <h2 class="heading--2">食谱原料</h2>
            <ul class="recipe__ingredient-list">
            ${this._data.ingredients.map(res => this._generateMarkupIngredient(res)).join('')}
            </ul>
          </div>
  
          <div class="recipe__directions">
            <h2 class="heading--2">怎么烹饪</h2>
            <p class="recipe__directions-text">
              这个食谱是由<span class="recipe__publisher">${this._data.publisher}</span>设计的；详细请查看他的网站说明。
            </p>
            <a
              class="btn--small recipe__btn"
              href="${this._data.sourceUrl}"
              target="_blank"
            >
              <span>详细说明</span>
              <svg class="search__icon">
                <use href="${icons}#icon-arrow-right"></use>
              </svg>
            </a>
          </div>
        `;
  }

  _generateMarkupIngredient(ing) {
    return `
            <li class="recipe__ingredient">
              <svg class="recipe__icon">
                <use href="${icons}#icon-check"></use>
              </svg>
              <div class="recipe__quantity">${ing.quantity != 0 ? fracty(ing.quantity) : ''}</div>
              <div class="recipe__description">
                <span class="recipe__unit">${ing.unit}</span>
                 ${ing.description}
              </div>
            </li>
          `;
  }
}

export default new RecipeViews();
