import * as model from './model.js';
import { MODAL_CLOSE_SEC } from './config.js';
import recipeView from './views/recipeView.js';
import searchView from './views/searchView.js';
import resultsView from './views/resultsView.js';
import paginationView from './views/paginationView.js';
import BookmarksView from './views/bookmarksView.js';
import addRecipeView from './views/addRecipeView.js';

import 'core-js/stable';
import 'regenerator-runtime/runtime';
import bookmarksView from './views/bookmarksView.js';

// NEW API URL (instead of the one shown in the video)
// https://forkify-api.jonas.io

// if (module.hot) {
//   module.hot.accept();
// }
///////////////////////////////////////
//菜单加载的控制逻辑
const controlRecipe = async function () {
  try {
    //获取所选食谱的hash值，及其对应网址id
    const id = window.location.hash.slice(1);
    // console.log(id);

    if (!id) return;
    //调用数据加载完成前的转圈函数
    recipeView.renderSpinner();

    //0.将选中的结果添加选中样式
    resultsView.update(model.getSearchResutsPage());
    //更新收藏书签内容
    bookmarksView.update(model.state.bookmarks);

    //1.调用加载食谱数据函数
    await model.loadRecipe(id);
    const recipe = model.state.recipe;

    //2.调用渲染食谱函数
    recipeView.render(recipe);

    //测试
    // controlServings();
  } catch (err) {
    console.error(err);
    recipeView.renderError();
  }
};

//菜单搜索控制逻辑
const controlSearchResults = async function () {
  try {
    //调用获取输入框内容函数并清空输入框函数
    const query = searchView.getQuery();
    if (!query) return;

    //只有在确认query存在，即搜索的是有效词才会触发转圈动画
    resultsView.renderSpinner();

    //将输入框元素导入到搜索包含对应内容的函数中，加载对应数据
    await model.loadSezrchResults(query);
    // console.log(model.state.search.results);

    //调用渲染搜索结果函数
    // resultsView.render(model.state.search.results);
    resultsView.render(model.getSearchResutsPage());

    //调用渲染分页按钮函数
    paginationView.render(model.state.search);
  } catch (err) {
    console.error(err);
  }
};

const controlPagination = function (goToPage) {
  resultsView.render(model.getSearchResutsPage(goToPage));
  paginationView.render(model.state.search);
};

//跟据人数调整菜谱原料数量的逻辑
const controlServings = function (newServings) {
  //调用更新人数和原料数数据的函数
  model.updateServings(newServings);
  //调用更新人数和原料数量视图的函数
  // recipeView.render(model.state.recipe);
  recipeView.update(model.state.recipe);
};

//收藏菜谱控制逻辑
const constrolAddBookmark = function () {
  //添加或移除收藏标签
  if (!model.state.recipe.bookmarked) {
    model.addBookmark(model.state.recipe);
  } else {
    model.deleteBookmark(model.state.recipe.id);
  }

  //更新视图
  recipeView.update(model.state.recipe);
  // console.log(model.state.recipe);

  //书签内内容渲染
  bookmarksView.render(model.state.bookmarks);
};

const constrolBookmark = function () {
  bookmarksView.render(model.state.bookmarks);
};

const controlAddRecipe = async function (newRecipe) {
  try {
    //渲染完成前的转圈动画
    addRecipeView.renderSpinner();

    // console.log(newRecipe);
    await model.uploadRecipe(newRecipe);
    // console.log(model.state.recipe);

    //渲染食谱视图
    recipeView.render(model.state.recipe);

    //渲染添加成功语句
    addRecipeView.renderMessage();

    //更新书签视图的显示
    bookmarksView.render(model.state.bookmarks);

    //由于页面渲染了添加的菜单，所以网址的id也要更新为对应的id
    //下述允许我们更改URL而部重新加载页面
    //pushState要三个参数，第一个是状态（这里不重要），第二个是标题（这里不重要），第三个是更新成的URL
    window.history.pushState(null, '', `#${model.state.recipe.id}`);
    //window.history.back(),自动返回上一个网页

    //关闭添加食谱的表单
    //计时器保证食谱视图加载完后再关闭
    //个人认为不要体验更好
    // setTimeout(function () {
    //   addRecipeView.toggleWindow();
    // }, MODAL_CLOSE_SEC * 1000);
  } catch (err) {
    console.error(err);
    addRecipeView.renderError(err.message);
  }
};

// 这一模式也就是将本该在controller里调用的函数作为参数传递给view方，本来结构是一个监听器然后直接写入回调，但是使用这一模式后，就需要让监听器在一个函数中，使其可以通过函数接受作为参数的回调来使用；
//发布-订阅模型：订阅方

const init = function () {
  bookmarksView.addHandlerRender(constrolBookmark);
  recipeView.addHandlerRender(controlRecipe);
  recipeView.addHandlerUpdateServings(controlServings);
  recipeView.addHandlerAddBookmark(constrolAddBookmark);
  searchView.addHandelerSearch(controlSearchResults);
  paginationView.addHandlerClick(controlPagination);
  addRecipeView.addHandlerUpload(controlAddRecipe);
  console.log('yyh');
  // controlServings();
};
init();
