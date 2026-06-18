import icons from 'url:../../img/icons.svg';

export default class View {
  _data;

  //接受传入的数据并在html里渲染食谱
  render(data, render = true) {
    if (!data || (Array.isArray(data) && data.length === 0))
      return this.renderError();

    this._data = data;
    const markup = this._generateMarkup();

    if (!render) return markup;

    this._clear();
    this._parentElement.insertAdjacentHTML('afterbegin', markup);
    // console.log(data);
  }

  update(data) {
    this._data = data;
    const newMarkup = this._generateMarkup();

    //将这个newMarkup转换成内存中的虚拟对象，方便与实际页面的DOM数据进行比较
    //下方调用的方法将newMarkup字符串转换成了真实的DOM节点对象
    const newDOM = document.createRange().createContextualFragment(newMarkup);
    const newElements = Array.from(newDOM.querySelectorAll('*'));
    const curElements = Array.from(this._parentElement.querySelectorAll('*'));

    //更新文本内容
    newElements.forEach((newEl, i) => {
      const curEl = curElements[i];
      if (!curEl) return;
      if (
        !newEl.isEqualNode(curEl) &&
        newEl.firstChild?.nodeValue.trim() !== ''
      ) {
        // console.log('💥', newEl.firstChild.nodeValue.trim());
        curEl.textContent = newEl.textContent;
      }

      // 更新元素属性
      if (!newEl.isEqualNode(curEl))
        //attributes会锁定所有已更改的属性
        Array.from(newEl.attributes).forEach(attr =>
          curEl.setAttribute(attr.name, attr.value),
        );
    });
  }

  //清除html里的内容
  _clear() {
    this._parentElement.innerHTML = '';
  }

  //获取数据完成前的转圈动画；
  renderSpinner() {
    const markup = `
    <div class="spinner">
      <svg>
         <use href="${icons}#icon-loader"></use>
      </svg>
    </div> 
  `;
    this._clear();
    this._parentElement.insertAdjacentHTML('afterbegin', markup);
  }

  //在view上显示错误处理
  renderError(message = this._errorMessage) {
    const markup = `
      <div class="error">
        <div>
          <svg>
            <use href="${icons}#icon-alert-triangle"></use>
          </svg>
        </div>
        <p>${message}</p>
      </div>
    `;
    this._clear();
    this._parentElement.insertAdjacentHTML('afterbegin', markup);
  }

  //在view上显示成功
  renderMessage(message = this._message) {
    const markup = `
      <div class="message">
        <div>
          <svg>
            <use href="${icons}#icon-smile"></use>
          </svg>
        </div>
        <p>${message}</p>
      </div>
    `;
    this._clear();
    this._parentElement.insertAdjacentHTML('afterbegin', markup);
  }
}
