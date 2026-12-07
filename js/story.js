
/* =================================
   THE LOST KINGDOM - STORY SYSTEM
================================= */

import { player } from "./gameState.js";
import { updateInventory } from "./inventory.js";
import { addXP } from "./levelSystem.js";
import { completeQuest, saveQuestProgress } from "./quest.js";




// =================================
// DISPLAY INITIAL CHOICES
// =================================



export function showInitialChoices() {
    const storyChoices = document.getElementById("storyChoices");

    storyChoices.innerHTML = "";
    storyChoices.classList.remove("show-choices");
    storyChoices.style.visibility = "hidden";

    const choices = [
        { text: "Explore the Forest", action: "explore" },
        { text: "Search the Area", action: "search" },
        { text: "Follow the Road", action: "road" }
    ];

    choices.forEach(choice => {
        const button = document.createElement("button");
        button.textContent = choice.text;

        button.addEventListener("click", () => {
            handleChoice(choice.action);
        });

        storyChoices.appendChild(button);
    });

    requestAnimationFrame(() => {
        setTimeout(() => {
            storyChoices.style.visibility = "visible";
            storyChoices.classList.add("show-choices");
        }, 2000);
    });
}




// =================================
// HANDLE PLAYER CHOICES
// =================================

export function handleChoice(action) {

    const storyText = document.getElementById("storyText");

    player.recordChoice(action);

    player.currentScene = action;

    switch (action) {

        

case "explore":

    addXP(20);

    const storyChoices = document.getElementById("storyChoices");

    // Hide choices while the character walks
    storyChoices.style.visibility = "hidden";
    storyChoices.classList.remove("show-choices");

    // Start automatic walking
    document.dispatchEvent(
        new CustomEvent("playerAutoWalk", {
            detail: { direction: "up" }
        })
    );

    // Wait for the character to finish walking
    setTimeout(() => {

        // Fade out the current narration
        storyText.classList.add("story-text-fade-out");

        setTimeout(() => {

            // Change the narration
            // CHANGE TO THE ANCIENT RUINS SCENE
const background = document.querySelector(
    "#gameWorld .game-world-background"
);

background.style.backgroundImage =
    'url("img/background/ancient-ruins-bg.png")';

// UPDATE THE NARRATION
storyText.textContent =
    "As you walk deeper into the forest, you discover ancient stone ruins hidden among the trees. A mysterious path leads toward a forgotten place.";

            // Restart the reveal animation
            storyText.classList.remove("story-text-fade-out");
            storyText.style.animation = "none";

            void storyText.offsetWidth;

            storyText.style.animation =
                "storyTextReveal 1.8s ease-out forwards";

            // Prepare the follow-up choices
            showFollowUpChoices([
                {
                    text: "Investigate the Strange Sound",
                    action: "investigate"
                },
                {
                    text: "Return to the Starting Area",
                    action: "return"
                }
            ]);

            // Show choices after narration begins
            setTimeout(() => {
                storyChoices.style.visibility = "visible";
                storyChoices.classList.add("show-choices");
            }, 900);

        }, 500);

    }, 1800);

        break;

case "search":

    storyText.textContent =
        "You search the surrounding area and notice a Wooden Shield lying among the old ruins. It might be useful for your journey.";

    showFollowUpChoices([
        { text: "Take the Wooden Shield", action: "take_shield" },
        { text: "Leave the Wooden Shield", action: "leave_shield" }
    ]);

    break;

case "road":

    storyText.textContent =
        "You follow the road and notice a distant kingdom beyond the hills.";

    showFollowUpChoices([
        { text: "Walk Toward the Kingdom", action: "kingdom" },
        { text: "Rest Beside the Road", action: "rest" }
    ]);

    break;

    }

}


// =================================
// DISPLAY FOLLOW-UP CHOICES
// =================================

export function showFollowUpChoices(choices) {

    const storyChoices = document.getElementById("storyChoices");

    storyChoices.innerHTML = "";

    choices.forEach(choice => {

        const button = document.createElement("button");

        button.textContent = choice.text;

        button.addEventListener("click", () => {
            handleNextChoice(choice.action);
        });

        storyChoices.appendChild(button);

    });

}


// =================================
// HANDLE SECOND DECISIONS
// =================================

export function handleNextChoice(action) {

    const storyText = document.getElementById("storyText");

    player.recordChoice(action);

    // SAVE CURRENT FOLLOW-UP SCENE
    player.currentScene = action;

    console.log("Player Decisions:", player.choicesMade);

switch (action) {

    case "investigate":
    addXP(25);

    storyText.textContent =
        "You discover a mysterious traveler hiding behind the trees. " +
        "He gives you an Iron Sword to help you survive.";

    break;


    case "enter_mysterious_ruins":

    document.dispatchEvent(
        new Event("enterMysteriousForestRuins")
    );

    return;


        case "return":

            storyText.textContent =
                "You return to the place where your adventure began.";

            break;


        case "take":

            addXP(20);

            storyText.textContent =
                "You pick up the mysterious object. It begins to glow.";

            player.addItem("Ancient Relic");

            updateInventory();

            console.log("Player Inventory:", player.inventory);

            break;


        case "leave":

            storyText.textContent =
                "You leave the Ancient Relic behind. " +
                "Nearby, you discover an old Wooden Shield.";

            player.addItem("Wooden Shield");

            updateInventory();

            break;

            case "take_shield":

    storyText.textContent =
        "You pick up the Wooden Shield. It may protect you during your journey.";

    player.addItem("Wooden Shield");

    updateInventory();

    console.log("Player Inventory:", player.inventory);

    addXP(10);

    break;


case "leave_shield":

    storyText.textContent =
        "You decide to leave the Wooden Shield behind and continue your journey.";

    break;


        case "kingdom":

    const background = document.querySelector(
        "#gameWorld .game-world-background"
    );

    // Transition to the kingdom
    background.style.backgroundImage =
        'url("img/background/kingdom_background.png")';

    // Update the narration
    storyText.textContent =
        "After passing through the ancient ruins, you finally arrive at a forgotten kingdom. Its towering walls stand before you, hiding the secrets of a lost civilization.";

    // Keep the current character visible
    document.getElementById("storyScreen").hidden = false;

    document.getElementById("kingdomScreen").hidden = true;

    // SHOW KINGDOM GUARD
const kingdomGuard = document.getElementById("kingdomGuard");

kingdomGuard.hidden = false;

startGuardIdleAnimation();

    break;


        case "rest":

            addXP(15);

            storyText.textContent =
                "You rest beside the road and discover a Health Potion.";

            player.addItem("Health Potion");

            updateInventory();

            console.log("Player Inventory:", player.inventory);

            break;

            case "enter_kingdom":

    // HIDE STORY SCREEN
    document.getElementById("storyScreen").hidden = true;

    // SHOW KINGDOM MAP
    document.getElementById("kingdomScreen").hidden = false;

    // MOVE THE GAME WORLD INTO THE KINGDOM
    document.dispatchEvent(new Event("enterKingdom"));

    return;

    case "enter_kingdom":

    storyText.textContent =
        "You pass through the enormous kingdom gates. An old guard approaches you and asks where you came from.";

    startGuardTalkAnimation();

    break;


case "explore_kingdom":

    storyText.textContent =
        "You explore the surroundings of the forgotten kingdom. You discover abandoned houses, ancient structures, and mysterious paths.";

    break;

    }

    

    // SHOW CHOICES BASED ON THE CURRENT SCENE
if (action === "kingdom") {
    showFollowUpChoices([
        { text: "Enter the Kingdom", action: "enter_kingdom" },
        { text: "Explore the Surrounding Area", action: "explore_kingdom" }
    ]);
} else if (action === "investigate") {
    showFollowUpChoices([
        { text: "Approach the Traveler", action: "enter_mysterious_ruins" }
    ]);
}

else {
    showInitialChoices();
}

}


// =================================
// RESTORE SAVED STORY SCENE
// =================================

export function restoreStoryScene() {

    const storyText = document.getElementById("storyText");

    switch (player.currentScene) {

        // INITIAL SCENE
        case "start":

            storyText.textContent =
                "You wake up in a mysterious land. " +
                "The sky is dark, the wind is cold, " +
                "and an unfamiliar forest surrounds you. " +
                "Somewhere beyond the trees lies a forgotten kingdom.";

            showInitialChoices();
            break;

        // EXPLORE FOREST
        case "explore":

            storyText.textContent =
                "You enter the dark forest. Strange sounds echo between the trees.";

            showFollowUpChoices([
                {
                    text: "Investigate the Strange Sound",
                    action: "investigate"
                },
                {
                    text: "Return to the Starting Area",
                    action: "return"
                }
            ]);

            break;

        // SEARCH AREA
        case "search":

            storyText.textContent =
                "You search the area and discover an old mysterious object.";

            showFollowUpChoices([
                {
                    text: "Take the Object",
                    action: "take"
                },
                {
                    text: "Leave the Object",
                    action: "leave"
                }
            ]);

            break;

        // FOLLOW THE ROAD
        case "road":

            storyText.textContent =
                "You follow the road and notice a distant kingdom beyond the hills.";

            showFollowUpChoices([
                {
                    text: "Walk Toward the Kingdom",
                    action: "kingdom"
                },
                {
                    text: "Rest Beside the Road",
                    action: "rest"
                }
            ]);

            break;

        // FOLLOW-UP SCENES
        case "investigate":

    storyText.textContent =
        "You discover a mysterious traveler hiding behind the trees. " +
        "He gives you an Iron Sword to help you survive.";

    showFollowUpChoices([
        {
            text: "Continue to the Kingdom",
            action: "kingdom"
        }
    ]);

    break;

        case "return":

            storyText.textContent =
                "You return to the place where your adventure began.";

            showInitialChoices();
            break;

        case "take":

            storyText.textContent =
                "You pick up the mysterious object. It begins to glow.";

            showInitialChoices();
            break;

        case "leave":

            storyText.textContent =
                "You leave the Ancient Relic behind. " +
                "Nearby, you discover an old Wooden Shield.";

            showInitialChoices();
            break;

        case "kingdom":

            storyText.textContent =
                "You approach the kingdom gates. A guard notices you.";

            showInitialChoices();
            break;

        case "rest":

            storyText.textContent =
                "You rest beside the road and discover a Health Potion.";

            showInitialChoices();
            break;

        default:

            player.currentScene = "start";
            restoreStoryScene();
            break;
    }
}


// =================================
// KINGDOM GUARD IDLE ANIMATION
// =================================

let guardIdleTimer = null;

export function startGuardIdleAnimation() {
    const guardSprite = document.getElementById("kingdomGuardSprite");

    if (!guardSprite) return;

    if (guardIdleTimer !== null) {
        clearInterval(guardIdleTimer);
    }

    let frame = 1;

    guardIdleTimer = setInterval(() => {
        frame++;

        if (frame > 8) {
            frame = 1;
        }

        guardSprite.src =
            `img/character/guard/guard-idle-${String(frame).padStart(2, "0")}.png`;

    }, 180);
}


export function startGuardTalkAnimation() {
    const guardSprite = document.getElementById("kingdomGuardSprite");

    if (!guardSprite) return;

    // Stop the previous animation
    if (guardIdleTimer !== null) {
        clearInterval(guardIdleTimer);
    }

    let frame = 1;

    guardIdleTimer = setInterval(() => {
        guardSprite.src =
            `img/character/guard-talk/guard-talk-${String(frame).padStart(2,"0")}.png`;

        frame++;

        if (frame > 4) {
            frame = 1;
        }
    }, 180);
}
