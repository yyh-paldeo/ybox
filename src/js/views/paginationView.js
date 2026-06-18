import View from './view.js';
import icons from 'url:../../img/icons.svg';

class PaginationView extends View {
  _parentElement = document.querySelector('.pagination');
  _curPage;

  addHandlerClick(handler) {
    this._parentElement.addEventListener('click', function (e) {
      const btn = e.target.closest('.btn--inline');
      if (!btn) return;
      const goToPage = +btn.dataset.goto;
      console.log(goToPage);
      handler(goToPage);
    });
  }

  _generateMarkup() {
    const curPage = this._data.page;
    const numPages = Math.ceil(
      this._data.results.length / this._data.resultPerPage,
    );
    //第一页但不止一页
    if (curPage === 1 && numPages > 1) {
      return this._generateMarkupNextButton(curPage);
    }
    //最后一页
    if (curPage === numPages && numPages > 1) {
      return this._generateMarkupPreButton(curPage);
    }
    //其他页
    if (curPage < numPages) {
      return (
        this._generateMarkupPreButton(curPage) +
        this._generateMarkupNextButton(curPage)
      );
    }
    //第一页且只有一页时
    return '';
  }

  _generateMarkupPreButton(curPage) {
    return `
         <button data-goto="${curPage - 1}" class="btn--inline pagination__btn--prev">
            <span>第${curPage - 1}页</span>
            <svg class="search__icon">
              <use href="${icons}#icon-arrow-left"></use>
            </svg>
          </button>`;
  }
  _generateMarkupNextButton(curPage) {
    return `
         <button data-goto="${curPage + 1}" class="btn--inline pagination__btn--next">
            <span>第${curPage + 1}页</span>
            <svg class="search__icon">
              <use href="${icons}#icon-arrow-right"></use>
            </svg>
          </button>`;
  }
}

export default new PaginationView();
