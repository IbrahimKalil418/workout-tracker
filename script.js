
console.log("VERSION 3 - SETS REPS WEIGHT");

const button = document.getElementById("addWorkoutBtn");
const workoutNameInput = document.getElementById("workoutName");
const workoutDurationInput = document.getElementById("workoutDuration");
const workoutCategoryInput = document.getElementById("workoutCategory");
const workoutSetsInput = document.getElementById("workoutSets");
const workoutRepsInput = document.getElementById("workoutReps");
const workoutWeightInput = document.getElementById("workoutWeight");
const workoutList = document.getElementById("workoutList");

let workouts = JSON.parse(localStorage.getItem("workouts")) || [];

function displayWorkouts() {
    workoutList.innerHTML = "";
    updateDashboard();

    workouts.forEach(function(workout, index) {
        const newWorkout = document.createElement("li");

        let details =
            workout.name + " - " +
            (workout.category || "Uncategorized") + " - " +
            workout.duration + " minutes - " +
            workout.date;

        if (workout.sets) {
            details += " | Sets: " + workout.sets;
        }

        if (workout.reps) {
            details += " | Reps: " + workout.reps;
        }

        if (workout.weight != null && workout.weight !== "") {
            details += " | Weight: " + workout.weight + " lbs";
        }

        newWorkout.textContent = details;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";

        deleteButton.addEventListener("click", function() {
            workouts.splice(index, 1);
            localStorage.setItem("workouts", JSON.stringify(workouts));
            displayWorkouts();
        });

        newWorkout.appendChild(deleteButton);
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

    workouts.push({
        name: name,
        category: category,
        duration: duration,
        sets: sets,
        reps: reps,
        weight: weight,
        date: new Date().toLocaleDateString()
    });

    localStorage.setItem("workouts", JSON.stringify(workouts));

    displayWorkouts();

    workoutNameInput.value = "";
    workoutDurationInput.value = "";
    workoutCategoryInput.value = "";
    workoutSetsInput.value = "";
    workoutRepsInput.value = "";
    workoutWeightInput.value = "";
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

