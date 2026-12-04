const FINAL_CODE = "AMERRYCHRISTMASHOHOHO";

async function loadCalendar() {

    const doorsResponse =
        await fetch("/doors");

    const progressResponse =
        await fetch("/progress");

    const doors =
        await doorsResponse.json();

    const progress =
        await progressResponse.json();

    renderAchievements(
        progress.achievements || []
    );

    const calendar =
        document.getElementById("calendar");

    calendar.innerHTML = "";

    const today = 24;

    // const today =
    //     new Date().getDate();

    for (let i = 1; i <= 24; i++) {

        const container =
            document.createElement("div");

        container.classList.add(
            "door-container"
        );

        const number =
            document.createElement("div");

        number.classList.add(
            "door-number"
        );

        number.textContent = i;

        const door =
            document.createElement("div");

        door.classList.add("door");

        if (
            progress.openedDoors.includes(i)
        ) {

            door.classList.add(
                "opened"
            );

        } else if (
            i <= today
        ) {

            door.classList.add(
                "available"
            );

        } else {

            door.classList.add(
                "locked"
            );
        }

        if (
            i <= today
        ) {

            door.onclick = () =>
                openDoor(
                    i,
                    doors,
                    door
                );

        } else {

            door.onclick = () =>
                showModal(
                    "Thou shalt not pass!",
                    "Diese Tür ist noch verschlossen. Nicht schummeln!"
                );
        }

        container.appendChild(
            number
        );

        container.appendChild(
            door
        );

        calendar.appendChild(
            container
        );
    }
}

function renderAchievements(
    achievements
) {

    const container =
        document.getElementById(
            "achievements"
        );

    if (!container) {
        return;
    }

    container.innerHTML = "";

    Object.entries(
        achievementDefinitions
    ).forEach(
        ([id, achievement]) => {

            const unlocked =
                achievements.includes(
                    id
                );

            const trophy =
                document.createElement(
                    "div"
                );

            trophy.classList.add(
                "achievement"
            );

            trophy.innerHTML = `
                <div class="achievement-icon">
                    ${unlocked ? achievement.icon : "🔒"}
                </div>
                <div>
                    ${unlocked ? achievement.name : "???"}
                </div>
            `;

            container.appendChild(
                trophy
            );
        }
    );
}

function showModal(
    title,
    text
) {

    document.getElementById(
        "modal-title"
    ).textContent =
        title;

    document.getElementById(
        "modal-body"
    ).textContent =
        text;

    document.getElementById(
        "modal"
    ).classList.remove(
        "hidden"
    );
}

function hideModal() {

    document.getElementById(
        "modal"
    ).classList.add(
        "hidden"
    );
}

function showQuizModal() {

    document.getElementById(
        "modal-title"
    ).textContent =
        "Ich hoffe du hast dir Notizen gemacht!";

    document.getElementById(
        "modal-body"
    ).innerHTML = `

        <p>
            Gib hier das Passwort ein:
        </p>

        <input
            id="quiz-input"
            type="text"
            placeholder="Passwort"
        >

        <button
            onclick="checkQuizCode()"
        >
            Prüfen
        </button>

        <div
            id="quiz-result"
            style="margin-top:10px;"
        ></div>

    `;

    document.getElementById(
        "modal"
    ).classList.remove(
        "hidden"
    );
}

async function checkQuizCode() {

    const enteredCode =
        document.getElementById(
            "quiz-input"
        ).value.trim();

    const result =
        document.getElementById(
            "quiz-result"
        );

    if (
        enteredCode === FINAL_CODE
    ) {

        result.innerHTML =
            "Korrekt!";

        await fetch(
            "/achievement/quiz_master",
            {
                method: "POST"
            }
        );

        setTimeout(
            async () => {

                showModal(
                    "Du hast das geheime Passwort gefunden!",
                    "Hier ist dein geheimer Code: 7954-9225-5631-9164. \n Dieser ist bei Toni für 12 (zwölf) Packungen Beef Jerky einlösbar."
                );

                const progress =
                    await fetch(
                        "/progress"
                    );

                const data =
                    await progress.json();

                renderAchievements(
                    data.achievements
                );

            },
            1000
        );

    } else {

        result.innerHTML =
            "Das war leider falsch.";
    }
}

async function openDoor(
    day,
    doors,
    doorElement
) {

    const doorData =
        doors.find(
            d => d.day === day
        );

    if (!doorData) {

        showModal(
            "Oops!",
            "Hinter dieser Tür liegt noch nichts."
        );

        return;
    }

    if (
        doorData.type === "quiz"
    ) {

        showQuizModal();
        return;
    }

    showModal(
        doorData.title,
        doorData.content
    );

    await fetch(
        `/open/${day}`,
        {
            method: "POST"
        }
    );

    doorElement.classList.remove(
        "available"
    );

    doorElement.classList.add(
        "opened"
    );

    unlockAchievements(
        day
    );
}

async function unlockAchievements(
    day
) {

    const progressResponse =
        await fetch(
            "/progress"
        );

    const progress =
        await progressResponse.json();

    if (
        day === 1
    ) {

        await fetch(
            "/achievement/first_door",
            {
                method: "POST"
            }
        );
    }

    if (
        progress.openedDoors.length >= 5
    ) {

        await fetch(
            "/achievement/five_doors",
            {
                method: "POST"
            }
        );
    }

    if (
        progress.openedDoors.length >= 24
    ) {

        await fetch(
            "/achievement/completed_calendar",
            {
                method: "POST"
            }
        );
    }

    const updatedProgress =
        await fetch(
            "/progress"
        );

    const updated =
        await updatedProgress.json();

    renderAchievements(
        updated.achievements
    );
}

document
    .getElementById(
        "close-modal"
    )
    .addEventListener(
        "click",
        hideModal
    );

document
    .getElementById(
        "modal"
    )
    .addEventListener(
        "click",
        (event) => {

            if (
                event.target.id ===
                "modal"
            ) {

                hideModal();
            }
        }
    );

loadCalendar();