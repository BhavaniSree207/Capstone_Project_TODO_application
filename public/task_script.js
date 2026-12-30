
const inputBox = document.getElementById("input-box");
const ListContainer = document.getElementById("list-container");

const API_URL = "/api/tasks";

// Add a new task
async function addTask() {
    const title = inputBox.value.trim();

    if (title === "") {
        alert("You did not mention anything. Kindly check.");
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title: title })
        });

        if (!response.ok) {
            throw new Error("Unable to add task.");
        }

        const task = await response.json();

        displayTask(task);
        inputBox.value = "";

    } catch (error) {
        console.error("Error adding task:", error);
        alert("Could not add the task. Please try again.");
    }
}


// Display a task on the webpage
function displayTask(task) {
    const li = document.createElement("li");

    li.dataset.id = task.id;
    li.textContent = task.title;

    if (task.completed) {
        li.classList.add("checked");
    }

    const span = document.createElement("span");
    span.textContent = "\u00d7";

    li.appendChild(span);
    ListContainer.appendChild(li);
}


// Complete or delete a task
ListContainer.addEventListener("click", async function (e) {

    const li = e.target.closest("li");

    if (!li || !ListContainer.contains(li)) {
        return;
    }

    const taskId = li.dataset.id;

    try {

        // Delete task when × is clicked
        if (e.target.tagName === "SPAN") {

            const response = await fetch(`${API_URL}/${taskId}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error("Unable to delete task.");
            }

            li.remove();
        }

        // Mark task as completed or incomplete
        else if (e.target === li) {

            const completed = !li.classList.contains("checked");

            const response = await fetch(`${API_URL}/${taskId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ completed: completed })
            });

            if (!response.ok) {
                throw new Error("Unable to update task.");
            }

            li.classList.toggle("checked", completed);
        }

    } catch (error) {
        console.error("Error updating task:", error);
        alert("Something went wrong. Please try again.");
    }
});


// Load saved tasks from SQLite database
async function showList() {

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Unable to fetch tasks.");
        }

        const tasks = await response.json();

        ListContainer.innerHTML = "";

        tasks.forEach(function (task) {
            displayTask(task);
        });

    } catch (error) {
        console.error("Error loading tasks:", error);
        alert("Could not load your tasks. Please check the server.");
    }
}


// Make addTask available to the HTML button's onclick
window.addTask = addTask;


// Load tasks when the page opens
showList();
