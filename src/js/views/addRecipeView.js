import View from './view.js';
import icons from 'url:../../img/icons.svg';

class AddRecipeView extends View {
  _parentElement = document.querySelector('.upload');
  _window = document.querySelector('.add-recipe-window');
  _overlay = document.querySelector('.overlay');
  _btnOpen = document.querySelector('.nav__btn--add-recipe');
  _btnClose = document.querySelector('.btn--close-modal');
  _message = '添加成功！';
  _html;

  constructor() {
    super();
    this._html = document.querySelector('.add-recipe-window').innerHTML;
    this._addHandlerShowWindow();
    this._addHandlerHideWindow();
  }

  toggleWindow() {
    this._overlay.classList.toggle('hidden');
    this._window.classList.toggle('hidden');
  }

  _addHandlerShowWindow() {
    this._btnOpen.addEventListener('click', this.toggleWindow.bind(this));
  }

  _addHandlerHideWindow() {
    this._btnClose.addEventListener('click', this.toggleWindow.bind(this));
    this._overlay.addEventListener('click', this.toggleWindow.bind(this));
  }

  addHandlerUpload(handler) {
    this._parentElement.addEventListener('submit', function (e) {
      e.preventDefault();
      //从表单中获取数据
      //new FormData是浏览器内置的构造函数，专门用来封装表单数据，方便 AJAX /fetch 上传表单、文件
      const dataArr = [...new FormData(this)];
      //fromEntries将条目数组转化成对象
      //   console.log(dataArr);
      const data = Object.fromEntries(dataArr);
      //获取完表单数据后，要通过API对数据进行处理，处理数据要在model里进行
      //而将两者数据连接的逻辑则要在controler里完成
      handler(data);
    });
  }

  _generateMarkup() {}
}

export default new AddRecipeView();
