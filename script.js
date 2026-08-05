console.log("dashboard.js loaded");

// 東京の緯度経度
const TOKYO_LAT = 35.6762;
const TOKYO_LON = 139.6503;

// Open-Meteoの天気コード(WMO)を日本語に変換する対応表
const WEATHER_CODE_MAP = {
  0: "快晴",
  1: "晴れ",
  2: "一部くもり",
  3: "くもり",
  45: "霧",
  48: "霧",
  51: "小雨",
  53: "雨",
  55: "強い雨",
  61: "雨",
  63: "雨",
  65: "大雨",
  71: "雪",
  73: "雪",
  75: "大雪",
  80: "にわか雨",
  81: "にわか雨",
  82: "激しいにわか雨",
  95: "雷雨",
};

function weatherCodeToText(code) {
  return WEATHER_CODE_MAP[code] || "不明";
}

async function loadWeather() {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${TOKYO_LAT}&longitude=${TOKYO_LON}` +
    `&current=temperature_2m,weather_code` +
    `&daily=temperature_2m_max,temperature_2m_min` +
    `&timezone=Asia%2FTokyo`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    const currentTemp = Math.round(data.current.temperature_2m);
    const weatherText = weatherCodeToText(data.current.weather_code);
    const maxTemp = Math.round(data.daily.temperature_2m_max[0]);
    const minTemp = Math.round(data.daily.temperature_2m_min[0]);

    document.getElementById("weather-temp").textContent = `${currentTemp}℃`;
    document.getElementById("weather-city").textContent = `東京 / ${weatherText}`;
    document.getElementById("weather-sub").textContent =
      `最高 ${maxTemp}℃ ・ 最低 ${minTemp}℃`;
  } catch (error) {
    console.error("天気の取得に失敗しました", error);
    document.getElementById("weather-city").textContent = "東京 / 取得失敗";
  }
}

loadWeather();

// --- TODOリスト ---

const TODO_STORAGE_KEY = "dashboard-todos";

// 初回アクセス時（保存データがまだない時）に表示するサンプル
const DEFAULT_TODOS = [
  { text: "買い物に行く", done: false },
  { text: "レポート提出", done: true },
  { text: "本を1章読む", done: false },
];

const todoListEl = document.getElementById("todo-list");
const todoFormEl = document.getElementById("todo-form");
const todoInputEl = document.getElementById("todo-input");

function loadTodos() {
  const saved = localStorage.getItem(TODO_STORAGE_KEY);
  return saved ? JSON.parse(saved) : DEFAULT_TODOS;
}

function saveTodos(todos) {
  localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos));
}

function renderTodos(todos) {
  todoListEl.innerHTML = "";

  todos.forEach((todo, index) => {
    const li = document.createElement("li");

    const label = document.createElement("label");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.addEventListener("change", () => toggleTodo(index));

    const span = document.createElement("span");
    span.textContent = todo.text;

    label.appendChild(checkbox);
    label.appendChild(span);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "todo-delete";
    deleteBtn.textContent = "×";
    deleteBtn.addEventListener("click", () => deleteTodo(index));

    li.appendChild(label);
    li.appendChild(deleteBtn);
    todoListEl.appendChild(li);
  });
}

function toggleTodo(index) {
  const todos = loadTodos();
  todos[index].done = !todos[index].done;
  saveTodos(todos);
  renderTodos(todos);
}

function deleteTodo(index) {
  const todos = loadTodos();
  todos.splice(index, 1);
  saveTodos(todos);
  renderTodos(todos);
}

function addTodo(text) {
  const todos = loadTodos();
  todos.push({ text, done: false });
  saveTodos(todos);
  renderTodos(todos);
}

todoFormEl.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = todoInputEl.value.trim();
  if (text === "") return;
  addTodo(text);
  todoInputEl.value = "";
});

renderTodos(loadTodos());
