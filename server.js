const express = require("express");
const fs = require("fs");

const app = express();

app.use(express.json());
app.use(express.static("public"));

const PORT = 3000;

/*
 * Helper Functions
 */

function loadProgress() {

    return JSON.parse(
        fs.readFileSync(
            "./data/progress.json",
            "utf8"
        )
    );
}

function saveProgress(progress) {

    fs.writeFileSync(
        "./data/progress.json",
        JSON.stringify(
            progress,
            null,
            2
        )
    );
}

/*
 * Doors
 */

app.get("/doors", (req, res) => {

    const doors = JSON.parse(
        fs.readFileSync(
            "./data/doors.json",
            "utf8"
        )
    );

    res.json(doors);
});

/*
 * Progress
 */

app.get("/progress", (req, res) => {

    const progress =
        loadProgress();

    if (!progress.openedDoors) {
        progress.openedDoors = [];
    }

    if (!progress.achievements) {
        progress.achievements = [];
    }

    res.json(progress);
});

/*
 * Open Door
 */

app.post("/open/:day", (req, res) => {

    const day =
        Number(
            req.params.day
        );

    const progress =
        loadProgress();

    if (!progress.openedDoors) {
        progress.openedDoors = [];
    }

    if (!progress.achievements) {
        progress.achievements = [];
    }

    if (
        !progress.openedDoors.includes(
            day
        )
    ) {

        progress.openedDoors.push(
            day
        );

        progress.openedDoors.sort(
            (a, b) => a - b
        );
    }

    saveProgress(progress);

    res.sendStatus(200);
});

/*
 * Unlock Achievement
 */

/*
 * Reset Progress
 * Development Only
 */

app.post("/reset", (req, res) => {

    const progress = {

        openedDoors: [],
        achievements: []

    };

    saveProgress(progress);

    res.sendStatus(200);
});

/*
 * Server Start
 */

app.listen(PORT, () => {

    console.log(
        `Advent calendar running on port ${PORT}`
    );

});