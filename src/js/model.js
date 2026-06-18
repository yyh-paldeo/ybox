import { async } from 'regenerator-runtime';
import { API_URL, RES_PER_PAGE, KEY } from './config.js';
// import { getJSON, sendJSON } from './helpers.js';
import { AJAX } from './helpers.js';
import recipeView from './views/recipeView.js';
import { RES_PER_PAGE } from './config.js';

export const state = {
  recipe: {},
  search: {
    query: '',
    results: [],
    resultPerPage: RES_PER_PAGE,
    page: 1,
  },
  bookmarks: [],
};

const creatRecipeObject = function (data) {
  const { recipe } = data.data;
  // console.log(recipe);
  return {
    id: recipe.id,
    title: recipe.title,
    publisher: recipe.publisher,
    sourceUrl: recipe.source_url,
    image: 'https://picsum.photos/600/400',
    servings: recipe.servings,
    cookingTime: recipe.cooking_time,
    ingredients: recipe.ingredients,
    //通过&&运算，只有当key存在时，就会返回最后的key: recipe.key这部分，然后返回的是一个对象，即key: recipe.key包在{}里面，再通过解构...，将他放入外层的对象中
    ...(recipe.key && { key: recipe.key }),
  };
};

//加载食谱信息函数
export const loadRecipe = async function (id) {
  try {
    //1.加载食谱
    const data = await AJAX(`${API_URL}${id}?key=${KEY}`);

    state.recipe = creatRecipeObject(data);

    if (state.bookmarks.some(bookmark => bookmark.id === id)) {
      state.recipe.bookmarked = true;
    } else {
      state.recipe.bookmarked = false;
    }
    // console.log(state.recipe);
  } catch (err) {
    throw err;
  }
};

//搜索食谱函数
export const loadSezrchResults = async function (query) {
  try {
    state.search.query = query;
    const data = await AJAX(`${API_URL}?search=${query}&key=${KEY}`);
    // console.log(data);

    state.search.results = data.data.recipes.map(rec => {
      return {
        id: rec.id,
        title: rec.title,
        publisher: rec.publisher,
        image: 'https://picsum.photos/600/400',
        ...(rec.key && { key: rec.key }),
      };
    });
    // console.log(state.search.results);
    //每次调用搜索函数时，都会将页数page重新赋值成1，以免继承上一次搜索结果，导致本次搜索不在第一页开始显示
    state.search.page = 1;
  } catch (err) {
    throw err;
  }
};

//搜索结果分页
export const getSearchResutsPage = function (page = state.search.page) {
  state.search.page = page;

  const start = (page - 1) * state.search.resultPerPage; //0;
  const end = page * state.search.resultPerPage; //9;

  return state.search.results.slice(start, end);
};

//调整人数的函数和原料的函数
export const updateServings = function (newServings) {
  state.recipe.ingredients.forEach(ing => {
    ing.quantity = (ing.quantity * newServings) / state.recipe.servings;
  });
  state.recipe.servings = newServings;
};

const persistBookmarks = function () {
  localStorage.setItem('bookmarks', JSON.stringify(state.bookmarks));
};

export const addBookmark = function (recipe) {
  //把收藏的菜谱数据到model对应数值里
  state.bookmarks.push(recipe);

  //修改view视图的显示，给对应菜谱添加收藏标记
  if (recipe.id === state.recipe.id) state.recipe.bookmarked = true;
  persistBookmarks();
};

export const deleteBookmark = function (id) {
  const index = state.bookmarks.findIndex(el => el.id === id);
  state.bookmarks.splice(index, 1);
  if (id === state.recipe.id) state.recipe.bookmarked = false;
  persistBookmarks();
};

const init = function () {
  const storage = localStorage.getItem('bookmarks');
  if (storage) state.bookmarks = JSON.parse(storage);
};
init();

//将从视图表单中获取的数据更新到API后端数据和本身的书签数组bookmark里
export const uploadRecipe = async function (newRecipe) {
  try {
    //获取到的newRecipe是转后的对象，要先将它转化回数组，再用数组方法处理
    // console.log(Object.entries(newRecipe));
    const ingredients = Object.entries(newRecipe)
      .filter(entry => entry[0].startsWith('ingredient') && entry[1] !== '')
      .map(ing => {
        const ingArr = ing[1].split(',').map(el => el.trim());
        if (ingArr.length !== 3) throw new Error('输入格式错误！');
        const [quantity, unit, description] = ingArr;
        return { quantity: quantity ? +quantity : null, unit, description };
      });
    // console.log(ingredients);

    const recipe = {
      title: newRecipe.title,
      source_url: newRecipe.sourceUrl,
      image_url: 'https://picsum.photos/600/400',
      publisher: newRecipe.publisher,
      cooking_time: +newRecipe.cookingTime,
      servings: +newRecipe.servings,
      ingredients: ingredients,
    };

    const data = await AJAX(`${API_URL}?key=${KEY}`, recipe);
    // console.log(data);
    state.recipe = creatRecipeObject(data);
    //默认自己添加的食谱要在自己的食谱收藏中，所以直接调用添加书签函数，将其加入bookmark数组中，并让其在在视图中可以显示，并保存在浏览器本地
    addBookmark(state.recipe);
  } catch (err) {
    throw err;
  }
};
