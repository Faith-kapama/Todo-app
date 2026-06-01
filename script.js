
const taskInput = document.getElementById("task-input");

// Gets the Add Task button
const addTaskBtn = document.getElementById("add-task");

// Gets the list container where todos will appear
const todosList = document.getElementById("todos-list");

// Gets the place where remaining items count is shown
const itemsLeft = document.getElementById("items-left");

// Gets the button used to remove completed tasks
const clearCompletedBtn = document.getElementById("clear-completed");

// Gets element shown when no tasks exist
const emptyState = document.querySelector(".empty-state");

// Gets date display element
const dateElement = document.getElementById("date");

// Gets all filter buttons (All / Active / Completed)
const filters = document.querySelectorAll(".filter");

// Array used to store all todo tasks
let todos = [];

// Current filter selected by user
// Starts with showing all tasks
let currentFilter = "all";

// ADD TASK EVENTS

// When Add Task button is clicked
addTaskBtn.addEventListener("click", () => {
  addTodo(taskInput.value);
});

// When Enter key is pressed inside input
taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    addTodo(taskInput.value);
  }
});

// When Clear Completed button is clicked
clearCompletedBtn.addEventListener("click", clearCompleted);

// ADD TODO FUNCTION

function addTodo(text) {

  // Prevent empty tasks
  if (text.trim() === "") return;

  // Create one todo object
  const todo = {

    // Unique id using current timestamp
    id: Date.now(),

    // Task text
    text,

    // New task starts incomplete
    completed: false,

    // Save date and time task was added
    createdAt: new Date().toLocaleString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
  };

  // Add task into array
  todos.push(todo);

  // Save tasks
  saveTodos();

  // Re-render tasks
  renderTodos();

  // Clear input field
  taskInput.value = "";
}

// SAVE TODOS

function saveTodos() {

  // Save array into localStorage
  localStorage.setItem("todos", JSON.stringify(todos));

  // Update remaining items count
  updateItemsCount();

  // Check empty state
  checkEmptyState();
}


// UPDATE ITEMS COUNT

function updateItemsCount() {

  // Get unfinished tasks
  const uncompletedTodos = todos.filter(
    (todo) => !todo.completed
  );

  // Show remaining items
  itemsLeft.textContent = `${uncompletedTodos.length} item${
    uncompletedTodos.length !== 1 ? "s" : ""
  } left`;
}

// EMPTY STATE CHECK

function checkEmptyState() {

  // Get filtered tasks
  const filteredTodos = filterTodos(currentFilter);

  // Show empty message if no tasks
  if (filteredTodos.length === 0) {
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");
  }
}

// FILTER TODOS

function filterTodos(filter) {

  switch (filter) {

    // Active tasks only
    case "active":
      return todos.filter((todo) => !todo.completed);

    // Completed tasks only
    case "completed":
      return todos.filter((todo) => todo.completed);

    // All tasks
    default:
      return todos;
  }
}

// RENDER TODOS

function renderTodos() {

  // Clear old list
  todosList.innerHTML = "";

  // Get filtered tasks
  const filteredTodos = filterTodos(currentFilter);

  // Loop through tasks
  filteredTodos.forEach((todo) => {

    // Create <li>
    const todoItem = document.createElement("li");

    // Add class
    todoItem.classList.add("todo-item");

    // If completed
    if (todo.completed) {
      todoItem.classList.add("completed");
    }
    // CHECKBOX

    // Create label
    const checkboxContainer = document.createElement("label");
    checkboxContainer.classList.add("checkbox-container");

    // Create checkbox
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";
    checkbox.classList.add("todo-checkbox");

    // Set checked state
    checkbox.checked = todo.completed;

    // Toggle completion
    checkbox.addEventListener("change", () =>
      toggleTodo(todo.id)
    );

    // Custom checkbox style
    const checkmark = document.createElement("span");
    checkmark.classList.add("checkmark");

    // Add checkbox into label
    checkboxContainer.appendChild(checkbox);

    // Add styled checkmark
    checkboxContainer.appendChild(checkmark);

    // TASK TEXT + DATE

    // Create container
    const textContainer = document.createElement("div");
    textContainer.classList.add("task-content");

    // Task text
    const todoText = document.createElement("span");
    todoText.classList.add("todo-item-text");
    todoText.textContent = todo.text;

    // Task date
    const todoDate = document.createElement("small");
    todoDate.classList.add("task-date");
    todoDate.textContent = `Added: ${todo.createdAt}`;

    // Add text into container
    textContainer.appendChild(todoText);

    // Add date into container
    textContainer.appendChild(todoDate);

    // DELETE BUTTON

    // Create delete button
    const deleteBtn = document.createElement("button");

    deleteBtn.classList.add("delete-btn");

    // Add icon
    deleteBtn.innerHTML =
      '<i class="fas fa-times"></i>';

    // Delete task when clicked
    deleteBtn.addEventListener("click", () =>
      deleteTodo(todo.id)
    );
    // APPEND EVERYTHING

    todoItem.appendChild(checkboxContainer);
    todoItem.appendChild(textContainer);
    todoItem.appendChild(deleteBtn);

    todosList.appendChild(todoItem);
  });
}

// CLEAR COMPLETED TASKS

function clearCompleted() {

  // Keep only unfinished tasks
  todos = todos.filter((todo) => !todo.completed);

  saveTodos();
  renderTodos();
}

// TOGGLE TASK COMPLETION

function toggleTodo(id) {

  todos = todos.map((todo) => {

    // Match selected task
    if (todo.id === id) {

      return {
        ...todo,

        // Reverse completed state
        completed: !todo.completed,
      };
    }

    return todo;
  });

  saveTodos();
  renderTodos();
}

// DELETE TASK

function deleteTodo(id) {

  // Remove selected task
  todos = todos.filter((todo) => todo.id !== id);

  saveTodos();
  renderTodos();
}
// LOAD SAVED TODOS

function loadTodos() {

  // Get saved data
  const storedTodos = localStorage.getItem("todos");

  // Convert JSON back to array
  if (storedTodos) {
    todos = JSON.parse(storedTodos);
  }

  renderTodos();
}
// FILTER BUTTON EVENTS

filters.forEach((filter) => {

  filter.addEventListener("click", () => {

    setActiveFilter(
      filter.getAttribute("data-filter")
    );
  });
}
);
// SET ACTIVE FILTER

function setActiveFilter(filter) {

  // Save current filter
  currentFilter = filter;

  // Update active button
  filters.forEach((item) => {

    if (
      item.getAttribute("data-filter") === filter
    ) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });

  // Re-render todos
  renderTodos();
}

// SHOW TODAY'S DATE

function setDate() {

  // Date formatting
  const options = {
    weekday: "long",
    month: "short",
    day: "numeric",
  };

  // Current date
  const today = new Date();

  // Show formatted date
  dateElement.textContent =
    today.toLocaleDateString("en-US", options);
}

// PAGE LOAD

window.addEventListener("DOMContentLoaded", () => {

  // Load saved tasks
  loadTodos();

  // Update remaining count
  updateItemsCount();

  // Show current date
  setDate();
});
