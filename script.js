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

/* VERSION 7 - FITNESS GOALS AND STREAKS */

function getDayKey(date) {
    return Date.UTC(
        date.getFullYear(),
        date.getMonth(),
        date.getDate()
    ) / 86400000;
}

function updateFitnessGoals() {
    const goalInput = document.getElementById("weeklyGoal");

    if (!goalInput) return;

    const goal = Number(localStorage.getItem("weeklyGoal")) || 3;

    goalInput.value = goal;

    const today = getDayKey(new Date());
    const startOfWeek = today - new Date().getDay();

    const workoutDays = new Set();

    let weeklyCount = 0;

    workouts.forEach(function(workout) {
        const date = new Date(workout.date);

        if (isNaN(date.getTime())) return;

        const day = getDayKey(date);

        if (day > today) return;

        workoutDays.add(day);

        if (day >= startOfWeek) {
            weeklyCount++;
        }
    });

    const percentage = Math.min(
        100,
        Math.round((weeklyCount / goal) * 100)
    );

    document.getElementById("goalProgress").textContent =
        weeklyCount + " / " + goal + " workouts";

    document.getElementById("goalBar").style.width =
        percentage + "%";

    document.getElementById("goalMessage").textContent =
        weeklyCount >= goal
            ? "Weekly goal completed!"
            : (goal - weeklyCount) + " workouts remaining";

    let currentStreak = 0;

    let checkDay = workoutDays.has(today)
        ? today
        : today - 1;

    while (workoutDays.has(checkDay)) {
        currentStreak++;
        checkDay--;
    }

    const sortedDays = Array.from(workoutDays)
        .sort(function(a, b) {
            return a - b;
        });

    let longestStreak = 0;
    let runningStreak = 0;

    sortedDays.forEach(function(day, index) {
        if (
            index > 0 &&
            day === sortedDays[index - 1] + 1
        ) {
            runningStreak++;
        } else {
            runningStreak = 1;
        }

        longestStreak = Math.max(
            longestStreak,
            runningStreak
        );
    });

    document.getElementById("currentStreak").textContent =
        currentStreak + (currentStreak === 1 ? " day" : " days");

    document.getElementById("longestStreak").textContent =
        longestStreak + (longestStreak === 1 ? " day" : " days");

    const activity = document.getElementById("weeklyActivity");

    activity.innerHTML = "";

    const labels = ["S", "M", "T", "W", "T", "F", "S"];

    labels.forEach(function(label, index) {
        const item = document.createElement("div");

        item.className = "activity-day";

        const dayLabel = document.createElement("span");
        dayLabel.textContent = label;

        const circle = document.createElement("div");

        const completed = workoutDays.has(
            startOfWeek + index
        );

        circle.className = completed
            ? "activity-circle completed"
            : "activity-circle";

        circle.textContent = completed ? "✓" : "–";

        item.appendChild(dayLabel);
        item.appendChild(circle);

        activity.appendChild(item);
    });
}

function initializeFitnessGoals() {
    const goalInput = document.getElementById("weeklyGoal");

    if (!goalInput) return;

    goalInput.addEventListener("change", function() {
        const goal = Number(goalInput.value);

        if (!Number.isInteger(goal) || goal < 1 || goal > 100) {
            alert("Enter a goal between 1 and 100 workouts.");
            updateFitnessGoals();
            return;
        }

        localStorage.setItem("weeklyGoal", goal);
        updateFitnessGoals();
    });

    const originalUpdateDashboard = updateDashboard;

    updateDashboard = function() {
        originalUpdateDashboard();
        updateFitnessGoals();
    };

    updateFitnessGoals();
}

initializeFitnessGoals();

console.log("VERSION 7 - FITNESS GOALS AND STREAKS");

/* VERSION 8 - WORKOUT ANALYTICS */

function updateAnalytics() {
    const monthlyElement = document.getElementById("monthlyWorkouts");

    if (!monthlyElement) return;

    const now = new Date();

    const monthlyWorkouts = workouts.filter(function(workout) {
        const date = new Date(workout.date);

        return date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear() &&
            date <= now;
    });

    const totalMinutes = workouts.reduce(function(total, workout) {
        return total + (Number(workout.duration) || 0);
    }, 0);

    const average = workouts.length
        ? Math.round(totalMinutes / workouts.length)
        : 0;

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const trainingTime = hours > 0
        ? hours + "h " + minutes + "m"
        : minutes + " min";

    const categories = new Map();

    workouts.forEach(function(workout) {
        if (!workout.category) return;

        categories.set(
            workout.category,
            (categories.get(workout.category) || 0) + 1
        );
    });

    const rankedCategories = Array.from(categories.entries())
        .sort(function(a, b) {
            return b[1] - a[1];
        });

    let topCategory = "—";

    if (rankedCategories.length > 0) {
        topCategory = rankedCategories[0][0];

        if (
            rankedCategories.length > 1 &&
            rankedCategories[0][1] === rankedCategories[1][1]
        ) {
            topCategory = "Tie";
        }
    }

    monthlyElement.textContent = monthlyWorkouts.length;

    document.getElementById("totalTrainingTime").textContent =
        trainingTime;

    document.getElementById("averageWorkout").textContent =
        average + " min";

    document.getElementById("topCategory").textContent =
        topCategory;

    updateWeeklyChart();
}

function updateWeeklyChart() {
    const chart = document.getElementById("weeklyChart");

    if (!chart) return;

    chart.innerHTML = "";

    const now = new Date();
    const today = getDayKey(now);
    const startOfWeek = today - now.getDay();

    const weeks = [];

    for (let i = 3; i >= 0; i--) {
        const start = startOfWeek - (i * 7);
        const end = start + 6;

        const count = workouts.filter(function(workout) {
            const date = new Date(workout.date);

            if (isNaN(date.getTime())) return false;

            const day = getDayKey(date);

            return day >= start &&
                day <= end &&
                day <= today;
        }).length;

        weeks.push({
            label: i === 0
                ? "This week"
                : i === 1
                    ? "Last week"
                    : i + " weeks ago",
            count: count
        });
    }

    const maxCount = Math.max(
        1,
        ...weeks.map(function(week) {
            return week.count;
        })
    );

    weeks.forEach(function(week) {
        const row = document.createElement("div");
        row.style.marginBottom = "16px";

        const label = document.createElement("div");

        label.style.display = "flex";
        label.style.justifyContent = "space-between";
        label.style.fontSize = "13px";
        label.style.marginBottom = "8px";

        const name = document.createElement("span");
        name.textContent = week.label;

        const count = document.createElement("strong");

        count.textContent = week.count +
            (week.count === 1 ? " workout" : " workouts");

        label.appendChild(name);
        label.appendChild(count);

        const track = document.createElement("div");

        track.style.background = "#374151";
        track.style.height = "12px";
        track.style.borderRadius = "8px";
        track.style.overflow = "hidden";

        const bar = document.createElement("div");

        bar.style.width =
            (week.count / maxCount * 100) + "%";

        bar.style.height = "100%";
        bar.style.background = "#6488ed";
        bar.style.borderRadius = "8px";

        track.appendChild(bar);
        row.appendChild(label);
        row.appendChild(track);
        chart.appendChild(row);
    });
}

const dashboardBeforeAnalytics = updateDashboard;

updateDashboard = function() {
    dashboardBeforeAnalytics();
    updateAnalytics();
};

updateAnalytics();

console.log("VERSION 8 - WORKOUT ANALYTICS");

// VERSION 9 - WORKOUT TIMER

const timerDisplay = document.getElementById("timerDisplay");
const timerStatus = document.getElementById("timerStatus");
const startTimerBtn = document.getElementById("startTimer");
const pauseTimerBtn = document.getElementById("pauseTimer");
const finishTimerBtn = document.getElementById("finishTimer");
const resetTimerBtn = document.getElementById("resetTimer");

let workoutTimer = JSON.parse(
    localStorage.getItem("workoutTimer")
) || {
    startedAt: null,
    elapsed: 0,
    state: "ready"
};

function saveWorkoutTimer() {
    localStorage.setItem(
        "workoutTimer",
        JSON.stringify(workoutTimer)
    );
}

function getTimerElapsed() {
    return workoutTimer.elapsed +
        (workoutTimer.state === "running"
            ? Date.now() - workoutTimer.startedAt
            : 0);
}

function updateWorkoutTimer() {
    const seconds = Math.floor(
        Math.max(0, getTimerElapsed()) / 1000
    );

    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    timerDisplay.textContent = [
        hours,
        minutes,
        remainingSeconds
    ].map(number =>
        String(number).padStart(2, "0")
    ).join(":");

    startTimerBtn.disabled =
        workoutTimer.state === "running" ||
        workoutTimer.state === "paused";

    pauseTimerBtn.disabled =
        workoutTimer.state !== "running" &&
        workoutTimer.state !== "paused";

    finishTimerBtn.disabled =
        workoutTimer.state !== "running" &&
        workoutTimer.state !== "paused";

    pauseTimerBtn.textContent =
        workoutTimer.state === "paused"
            ? "Resume"
            : "Pause";

    const messages = {
        ready: "Ready to train",
        running: "Workout in progress",
        paused: "Workout paused",
        finished: "Workout completed!"
    };

    timerStatus.textContent =
        messages[workoutTimer.state];
}

startTimerBtn.addEventListener("click", () => {
    workoutTimer.elapsed = 0;
    workoutTimer.startedAt = Date.now();
    workoutTimer.state = "running";

    saveWorkoutTimer();
    updateWorkoutTimer();
});

pauseTimerBtn.addEventListener("click", () => {
    if (workoutTimer.state === "running") {
        workoutTimer.elapsed = getTimerElapsed();
        workoutTimer.startedAt = null;
        workoutTimer.state = "paused";
    } else if (workoutTimer.state === "paused") {
        workoutTimer.startedAt = Date.now();
        workoutTimer.state = "running";
    }

    saveWorkoutTimer();
    updateWorkoutTimer();
});

finishTimerBtn.addEventListener("click", () => {
    workoutTimer.elapsed = getTimerElapsed();
    workoutTimer.startedAt = null;
    workoutTimer.state = "finished";

    const duration = Math.max(
        1,
        Math.round(workoutTimer.elapsed / 60000)
    );

    document.getElementById("workoutDuration").value =
        duration;

    saveWorkoutTimer();
    updateWorkoutTimer();
});

resetTimerBtn.addEventListener("click", () => {
    if (
        workoutTimer.state === "running" ||
        workoutTimer.state === "paused"
    ) {
        if (!confirm("Reset your current workout timer?")) {
            return;
        }
    }

    workoutTimer = {
    startedAt: null,
    elapsed: 0,
    state: "ready",
    mode: timerMode.value,
    target: getCountdownDuration()
};

    saveWorkoutTimer();
    updateEnhancedTimer();
});



document.addEventListener(
    "visibilitychange",
    () => updateEnhancedTimer()
);

updateWorkoutTimer();

// VERSION 9.1 - COUNTDOWN SETTINGS

const timerMode = document.getElementById("timerMode");
const countdownSettings = document.getElementById("countdownSettings");
const countdownMinutes = document.getElementById("countdownMinutes");
const countdownSeconds = document.getElementById("countdownSeconds");
const timerAlarm = document.getElementById("timerAlarm");

function getCountdownDuration() {
    const minutes = Math.max(
        0, Math.min(999, Math.floor(Number(countdownMinutes.value) || 0))
    );

    const seconds = Math.max(
        0, Math.min(59, Math.floor(Number(countdownSeconds.value) || 0))
    );

    return (minutes * 60 + seconds) * 1000;
}

function updateCountdownSettings() {
    countdownSettings.hidden =
        timerMode.value !== "countdown";
}

timerMode.addEventListener(
    "change",
    updateCountdownSettings
);

updateCountdownSettings();

// VERSION 9.1 - COUNTDOWN ENGINE

const originalTimerUpdate = updateWorkoutTimer;

function updateEnhancedTimer() {
    const active =
        workoutTimer.state === "running" ||
        workoutTimer.state === "paused";

    timerMode.disabled = active;
    countdownMinutes.disabled = active;
    countdownSeconds.disabled = active;

    if (
        workoutTimer.mode === "countdown" &&
        workoutTimer.state === "running" &&
        getTimerElapsed() >= workoutTimer.target
    ) {
    
workoutTimer.elapsed = workoutTimer.target;
workoutTimer.startedAt = null;
workoutTimer.state = "finished";

saveWorkoutTimer();

workoutDurationInput.value = Math.max(
    1,
    Math.round(workoutTimer.elapsed / 60000)
);

playTimerAlarm();

    }

    originalTimerUpdate();

    if (timerMode.value === "countdown") {
        const remaining =
            workoutTimer.state === "ready"
                ? getCountdownDuration()
                : Math.max(
                    0,
                    workoutTimer.target - getTimerElapsed()
                );

        const totalSeconds = Math.ceil(remaining / 1000);

        timerDisplay.textContent = [
            Math.floor(totalSeconds / 3600),
            Math.floor((totalSeconds % 3600) / 60),
            totalSeconds % 60
        ].map(n => String(n).padStart(2, "0")).join(":");

        if (
            workoutTimer.state === "finished" &&
            remaining === 0
        ) {
            timerStatus.textContent = "Time is up!";
        }
    }
}

startTimerBtn.addEventListener("click", () => {
    workoutTimer.mode = timerMode.value;
    workoutTimer.target = getCountdownDuration();

    saveWorkoutTimer();
    updateEnhancedTimer();
});

timerMode.addEventListener("change", () => {
    workoutTimer = {
        startedAt: null,
        elapsed: 0,
        state: "ready",
        mode: timerMode.value,
        target: getCountdownDuration()
    };

    saveWorkoutTimer();
    updateEnhancedTimer();
});

countdownMinutes.addEventListener(
    "input", updateEnhancedTimer
);

countdownSeconds.addEventListener(
    "input", updateEnhancedTimer
);

if (workoutTimer.mode) {
    timerMode.value = workoutTimer.mode;

    if (workoutTimer.mode === "countdown") {
        countdownMinutes.value =
            Math.floor(workoutTimer.target / 60000);

        countdownSeconds.value =
            Math.floor(workoutTimer.target / 1000) % 60;
    }
}
let timerAudioContext;
updateCountdownSettings();
updateEnhancedTimer();

setInterval(updateEnhancedTimer, 100);

// VERSION 9.1 - ALARM SOUND



function prepareTimerAudio() {
    try {
        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!timerAudioContext) {
            timerAudioContext = new AudioContextClass();
        }

        if (timerAudioContext.state === "suspended") {
            timerAudioContext.resume().catch(() => {});
        }
    } catch (error) {
        console.warn("Timer audio unavailable", error);
    }
}

function playTimerAlarm() {
    if (!timerAlarm.checked || !timerAudioContext) {
        return;
    }

    const now = timerAudioContext.currentTime;

    for (let i = 0; i < 3; i++) {
        const oscillator = timerAudioContext.createOscillator();
        const gain = timerAudioContext.createGain();

        const start = now + i * 0.5;

        oscillator.type = "sine";
        oscillator.frequency.value = 880;

        gain.gain.setValueAtTime(0.25, start);
        gain.gain.exponentialRampToValueAtTime(
            0.001, start + 0.3
        );

        oscillator.connect(gain);
        gain.connect(timerAudioContext.destination);

        oscillator.start(start);
        oscillator.stop(start + 0.3);
    }
}

startTimerBtn.addEventListener(
    "click", prepareTimerAudio
);

pauseTimerBtn.addEventListener(
    "click", prepareTimerAudio
);

// VERSION 9.1 - COUNTDOWN VALIDATION

startTimerBtn.addEventListener("click", (event) => {
    if (
        timerMode.value === "countdown" &&
        getCountdownDuration() === 0
    ) {
        event.preventDefault();
        event.stopImmediatePropagation();

        alert("Please set a countdown duration.");
    }
}, true);





