// * DOM ELEMENTS

let input = document.querySelector("#searchInput");
let results = document.querySelector("#results");
let container = document.querySelector(".container");

let message = document.createElement("p");
container.appendChild(message);

// * state variables

const state = {
  debounceId: null,
  controller: null,
  selectedIndex: -1,
  cacheMap: new Map(),
};

// ? if result clicked, then put that clicked value in the input field and clear the lists


function handleResultClick(e){
if (e.target.tagName !== "LI") return;
  input.value = e.target.innerText;
  clearResult();
  setMsg("");
  state.selectedIndex = -1;
}

// ? render no matter what the data comes
function renderMovies(movies) {
  clearResult();
  state.selectedIndex = -1;
  movies.forEach((curMovie) => {
    const li = document.createElement("li");
    li.textContent = curMovie.Title;
    results.appendChild(li);
  });
  setMsg("");
}

// * function to get the movies

// ? Data Layer (API)

async function getMovies(query) {
  if (state.cacheMap.has(query)) {
    return state.cacheMap.get(query);
  }

  if (state.controller) {
    state.controller.abort();
  }

  state.controller = new AbortController();

  try {
    const res = await fetch(
      `https://www.omdbapi.com/?s=${query}&apikey=434b0c29`,
      { signal: state.controller.signal },
    );
    const data = await res.json();

    if (data.Search) {
      state.cacheMap.set(query, data.Search);
      return data.Search;
    } else {
      return null;
    }
  } catch (err) {
    if (err.name === "AbortError") return;
    throw err;
  } finally {
    state.controller = null;
  }
}

// ? to get the API data, call API

async function fetchMovies(query) {
  const movies = await getMovies(query);

  if (movies === undefined) return; // ? if the reqested is aborted

  if (!movies) {
    clearResult();
    setMsg("No Result Found, please try again!");
    return;
  }

  renderMovies(movies);
}

// ? user input lai track garni

function handleInput(e) {
  state.selectedIndex = -1;
  let userQuery = e.target.value.toLowerCase().trim();
  clearTimeout(state.debounceId);

  state.debounceId = setTimeout(() => {
    if (!userQuery) {
      clearResult();
      setMsg("Start to type something...");
      return;
    }
    fetchMovies(userQuery);
  }, 500);
} 



function handleNavigation(e) {
  const allResults = results.querySelectorAll("li");
  if (allResults.length === 0) return;

  if (e.key !== "ArrowUp" && e.key !== "ArrowDown" && e.key !== "Enter") {
    return;
  }

  e.preventDefault();

  if (e.key === "ArrowDown") {
    state.selectedIndex = (state.selectedIndex + 1) % allResults.length;
    updateSelection(allResults);
  }

  if (e.key === "ArrowUp") {
    state.selectedIndex--;
    if (state.selectedIndex === -1) {
      state.selectedIndex = allResults.length - 1;
    }
    updateSelection(allResults);
  }

  if (e.key === "Enter") {
    if (state.selectedIndex >= 0) {
      input.value = allResults[state.selectedIndex].textContent;
      clearResult();
      state.selectedIndex = -1;
      setMsg("");
    }
  }
}


// ? UI FUNCTIONS 

function clearResult() {
  results.innerHTML = "";
}

function setMsg(text) {
  message.textContent = text;
}

function updateSelection(allResults) {
  allResults.forEach((item) => {
    item.classList.remove("active");
  });
  
  if (state.selectedIndex >= 0) {
    allResults[state.selectedIndex].classList.add("active");
  }
}

input.addEventListener("input", handleInput);
input.addEventListener("keydown", handleNavigation);
results.addEventListener('click', handleResultClick);

setMsg("Start by typing something...");