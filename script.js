console.log("VERSION 6 - SEARCH FILTER SORT");

const button = document.getElementById("addWorkoutBtn");
const workoutNameInput = document.getElementById("workoutName");
const workoutDurationInput = document.getElementById("workoutDuration");
const workoutCategoryInput = document.getElementById("workoutCategory");
const workoutSetsInput = document.getElementById("workoutSets");
const workoutRepsInput = document.getElementById("workoutReps");
const workoutWeightInput = document.getElementById("workoutWeight");
const workoutList = document.getElementById("workoutList");

let workouts = JSON.parse(localStorage.getItem("workouts")) || [];
let editingIndex = -1;
const searchInput = document.getElementById("searchWorkout");
const filterCategory = document.getElementById("filterCategory");
const sortWorkouts = document.getElementById("sortWorkouts");
const workoutCount = document.getElementById("workoutCount");

searchInput.addEventListener("input", displayWorkouts);
filterCategory.addEventListener("change", displayWorkouts);
sortWorkouts.addEventListener("change", displayWorkouts);

const cancelButton = document.createElement("button");
cancelButton.textContent = "Cancel Edit";
cancelButton.style.display = "none";
cancelButton.type = "button";

button.insertAdjacentElement("afterend", cancelButton);

cancelButton.addEventListener("click", resetForm);

function resetForm() {
    workoutNameInput.value = "";
    workoutDurationInput.value = "";
    workoutCategoryInput.value = "";
    workoutSetsInput.value = "";
    workoutRepsInput.value = "";
    workoutWeightInput.value = "";

    editingIndex = -1;
    button.textContent = "Add Workout";
    cancelButton.style.display = "none";
}

function createStat(label, value) {
    const stat = document.createElement("div");
    stat.className = "workout-stat";

    const statLabel = document.createElement("span");
    statLabel.className = "stat-label";
    statLabel.textContent = label;

    const statValue = document.createElement("strong");
    statValue.className = "stat-value";
    statValue.textContent = value;

    stat.appendChild(statLabel);
    stat.appendChild(statValue);

    return stat;
}

function displayWorkouts() {
    workoutList.innerHTML = "";
    updateDashboard();

    const searchTerm = searchInput.value.trim().toLowerCase();
const selectedCategory = filterCategory.value;
const selectedSort = sortWorkouts.value;

let visibleWorkouts = workouts.map(function(workout, index) {
    return { workout, index };
});

visibleWorkouts = visibleWorkouts.filter(function(item) {
    const workout = item.workout;

    const matchesSearch = workout.name
        .toLowerCase()
        .includes(searchTerm);

    const matchesCategory =
        selectedCategory === "" ||
        (workout.category || "Uncategorized") === selectedCategory;

    return matchesSearch && matchesCategory;
});

visibleWorkouts.sort(function(a, b) {
    if (selectedSort === "oldest") {
        return new Date(a.workout.date) -
            new Date(b.workout.date) ||
            a.index - b.index;
    }

    if (selectedSort === "heaviest") {
        return Number(b.workout.weight || 0) -
            Number(a.workout.weight || 0);
    }

    if (selectedSort === "longest") {
        return Number(b.workout.duration) -
            Number(a.workout.duration);
    }

    return new Date(b.workout.date) -
        new Date(a.workout.date) ||
        b.index - a.index;
});

workoutCount.textContent =
    visibleWorkouts.length +
    (visibleWorkouts.length === 1
        ? " workout found"
        : " workouts found");

if (visibleWorkouts.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.textContent = "No matching workouts found.";
    emptyMessage.className = "empty-message";
    workoutList.appendChild(emptyMessage);
}

visibleWorkouts.forEach(function({ workout, index }) {
        const newWorkout = document.createElement("li");
        newWorkout.className = "workout-card";

        const header = document.createElement("div");
        header.className = "workout-header";

        const name = document.createElement("h3");
        name.className = "workout-title";
        name.textContent = workout.name;

        const category = document.createElement("span");
        category.className = "workout-category";
        category.textContent = workout.category || "Uncategorized";

        header.appendChild(name);
        header.appendChild(category);

        const date = document.createElement("div");
        date.className = "workout-date";
        date.textContent = workout.date;

        const stats = document.createElement("div");
        stats.className = "workout-stats";

        stats.appendChild(createStat(
            "Sets",
            workout.sets || "—"
        ));

        stats.appendChild(createStat(
            "Reps",
            workout.reps || "—"
        ));

        stats.appendChild(createStat(
            "Weight",
            workout.weight != null && workout.weight !== ""
                ? workout.weight + " lbs"
                : "—"
        ));

        stats.appendChild(createStat(
            "Duration",
            workout.duration + " min"
        ));

        const actions = document.createElement("div");
        actions.className = "workout-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-button";
        editButton.type = "button";

        editButton.addEventListener("click", function() {
            editingIndex = index;

            workoutNameInput.value = workout.name;
            workoutDurationInput.value = workout.duration;
            workoutCategoryInput.value = workout.category || "";
            workoutSetsInput.value = workout.sets ?? "";
            workoutRepsInput.value = workout.reps ?? "";
            workoutWeightInput.value = workout.weight ?? "";

            button.textContent = "Save Changes";
            cancelButton.style.display = "block";

            workoutNameInput.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            if (!confirm("Delete this workout?")) {
                return;
            }

            workouts.splice(index, 1);

            if (editingIndex === index) {
                resetForm();
            } else if (editingIndex > index) {
                editingIndex--;
            }

            localStorage.setItem("workouts", JSON.stringify(workouts));
            displayWorkouts();
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        newWorkout.appendChild(header);
        newWorkout.appendChild(date);
        newWorkout.appendChild(stats);
        newWorkout.appendChild(actions);

        workoutList.appendChild(newWorkout);
    });
}

button.addEventListener("click", function() {
    const name = workoutNameInput.value.trim();
    const duration = workoutDurationInput.value;
    const category = workoutCategoryInput.value;
    const sets = workoutSetsInput.value;
    const reps = workoutRepsInput.value;
    const weight = workoutWeightInput.value;

    if (name === "" || duration === "" || Number(duration) <= 0) {
        alert("Please enter a workout name and valid duration.");
        return;
    }

    if (
        !workoutDurationInput.checkValidity() ||
        !workoutSetsInput.checkValidity() ||
        !workoutRepsInput.checkValidity() ||
        !workoutWeightInput.checkValidity()
    ) {
        alert("Please enter valid workout details.");
        return;
    }

    const workoutData = {
        name: name,
        category: category,
        duration: duration,
        sets: sets,
        reps: reps,
        weight: weight,
        date: editingIndex === -1
            ? new Date().toLocaleDateString()
            : workouts[editingIndex].date
    };

    if (editingIndex === -1) {
        workouts.push(workoutData);
    } else {
        workouts[editingIndex] = workoutData;
    }

    localStorage.setItem("workouts", JSON.stringify(workouts));

    resetForm();
    displayWorkouts();
});

function updateDashboard() {
    const totalWorkouts = workouts.length;

    const totalMinutes = workouts.reduce(function(total, workout) {
        return total + Number(workout.duration);
    }, 0);

    const now = new Date();
    const startOfWeek = new Date(now);

    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(now.getDate() - now.getDay());

    const weeklyWorkouts = workouts.filter(function(workout) {
        const workoutDate = new Date(workout.date);
        return workoutDate >= startOfWeek && workoutDate <= now;
    }).length;

    document.getElementById("totalWorkouts").textContent = totalWorkouts;
    document.getElementById("totalMinutes").textContent = totalMinutes;
    document.getElementById("weeklyWorkouts").textContent = weeklyWorkouts;
}

displayWorkouts();




