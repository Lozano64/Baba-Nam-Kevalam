/* =================================
   BABA NAM KEVALAM - MAIN CONTROLLER
================================= */

import { updatePlayerStatus } from "./player.js";
import { updateInventory, addInventoryItem } from "./inventory.js";
import {
    showInitialChoices,
    restoreStoryScene,
    startGuardIdleAnimation,
    startGuardTalkAnimation
} from "./story.js";
import { updateEquipmentDisplay } from "./equipment.js";
import { updateXPDisplay } from "./levelSystem.js";
import {
    player,
    setActiveCharacter,
    getActiveCharacter,
    resetCharacters
} from "./gameState.js";
import {
    getAllQuests,
    completeQuest,
    getQuestStatus,
    saveQuestProgress,
    loadQuestProgress,
    resetQuestProgress
} from "./quest.js";

import { addXP } from "./levelSystem.js";
import { kingDialogue } from "./kingDialogue.js";
import { tinDialogue } from "./tinDialogue.js";


/* =================================
   AUDIO SYSTEM
================================= */

// SOUND EFFECTS
const buttonClickSound = new Audio("./audio/sfx/button-click.wav");
const menuOpenSound = new Audio("./audio/sfx/menu-open.wav");
const menuCloseSound = new Audio("./audio/sfx/menu-close.wav");


// CHAPTER 1 AMBIENT MUSIC
const ambientSound = new Audio(
    "./audio/chapter1-ambient.wav"
);

ambientSound.loop = true;
ambientSound.volume = 0.35;

// WORLD BACKGROUND MUSIC
const kingdomMusic = new Audio("./audio/kingdom-music.wav");
const castleMusic = new Audio("./audio/castle-music.wav");
const zombieMusic = new Audio("./audio/zombie-music.wav");
const ruinsMusic = new Audio("./audio/ruins-music.wav");
const smileMusic = new Audio("./audio/smile-music.wav");

// MUSIC SETTINGS
const worldMusicTracks = [
    kingdomMusic,
    castleMusic,
    zombieMusic,
    ruinsMusic,
    smileMusic
];

worldMusicTracks.forEach(music => {
    music.loop = true;
    music.volume = 0.35;
});

// SWITCH WORLD BACKGROUND MUSIC
function playWorldMusic(selectedMusic) {

    // STOP ALL WORLD MUSIC
    worldMusicTracks.forEach(music => {
        music.pause();
        music.currentTime = 0;
    });

    // STOP BABA WORLD MUSIC
    babaWorldMusic.pause();
    babaWorldMusic.currentTime = 0;

    // STOP ENDING MUSIC
    endingMusic.pause();
    endingMusic.currentTime = 0;

    // PLAY SELECTED MUSIC
    selectedMusic.currentTime = 0;

    selectedMusic.play().catch(error => {
        console.log("Music playback failed:", error);
    });
}

// AUDIO SETTINGS ELEMENTS

const soundVolumeSlider = document.getElementById("soundVolume");
const soundVolumeValue = document.getElementById("soundVolumeValue");

const muteAudioCheckbox = document.getElementById("muteAudio");

let soundEffectsVolume = 0.8;
let isAudioMuted = false;


// PLAY SOUND EFFECT
function playSound(sound) {

    if (isAudioMuted) return;

    sound.currentTime = 0;
    sound.volume = soundEffectsVolume;

    sound.play().catch(error => {
        console.log("Audio playback prevented:", error);
    });

}

// SOUND EFFECTS VOLUME
soundVolumeSlider.addEventListener("input", function () {

    soundEffectsVolume = this.value / 100;
    soundVolumeValue.textContent = this.value + "%";

});


// MUTE ALL AUDIO
muteAudioCheckbox.addEventListener("change", function () {

    isAudioMuted = this.checked;

    ambientSound.muted = isAudioMuted;

});



/* =================================
   GET HTML ELEMENTS
================================= */

const loginScreen = document.getElementById("loginScreen");
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const playerWelcome = document.getElementById("playerWelcome");
const logoutButton = document.getElementById("logoutButton");

const profileScreen = document.getElementById("profileScreen");
const profileButton = document.getElementById("profileButton");
const backToMenuButton = document.getElementById("backToMenuButton");
let returnToGameAfterProfile = false;

const settingsScreen = document.getElementById("settingsScreen");
const settingsButton = document.getElementById("settingsButton");
const backFromSettings = document.getElementById("backFromSettings");

const mainMenu = document.querySelector(".main-menu");
const storyScreen = document.getElementById("storyScreen");

// ADVENTURE INTRO SCREEN
const adventureIntroScreen = document.getElementById("adventureIntroScreen");

// CHARACTER SELECTION SCREEN
const characterSelectionScreen = document.getElementById("characterSelectionScreen");

const barakOption = document.getElementById("barakOption");
const basteOption = document.getElementById("basteOption");

const selectBarakButton = document.getElementById("selectBarakButton");
const selectBasteButton = document.getElementById("selectBasteButton");

const confirmCharacterButton = document.getElementById("confirmCharacterButton");
const backToMainMenuFromSelection = document.getElementById("backToMainMenuFromSelection");

let selectedCharacter = null;

// HERO MOVEMENT
const introHero = document.querySelector(".intro-hero");

// TWO-CHARACTER SYSTEM
const characterOne = document.getElementById("characterOne");
const characterTwo = document.getElementById("characterTwo");

let activeCharacter = 1;

// CHARACTER POSITIONS
let characterOneX = 0;
let characterOneY = 0;

let characterTwoX = 0;
let characterTwoY = 0;
// ORIGINAL MYSTERIOUS LAND STARTING POSITIONS
let startingCharacterOneX = 0;
let startingCharacterOneY = 0;
let startingCharacterTwoX = 0;
let startingCharacterTwoY = 0;

// COMPANION FOLLOW SETTINGS
const companionFollowDistance = 100;
const gameMoveSpeed = 180;

// GAME WORLD MOVEMENT INPUT
const gameKeys = new Set();

// AUTOMATIC FOREST WALK SETTINGS
let autoWalkTargetY = null;
let isAutoWalking = false;

// BABA MASTER NPC INTERACTION
const babaMasterNPC = document.getElementById("babaMasterNPC");
const babaMasterDialogue = document.getElementById("babaMasterDialogue");
const nextBabaDialogueButton = document.getElementById("nextBabaDialogueButton");

let babaMasterNearby = false;
let babaMasterDialogueOpen = false;


// KINGDOM GUARD INTERACTION
const kingdomGuardNPC = document.getElementById("kingdomGuard");

// KING ALEX INTERACTION
const alexCastleNPC = document.getElementById("alexCastleNPC");

let kingAlexNearby = false;
let kingAlexDialogueOpen = false;

// CREATE KING INTERACTION PROMPT
const kingAlexHint = document.createElement("div");

kingAlexHint.textContent = "E — TALK TO KING";

kingAlexHint.style.cssText = `
    position: fixed;
    display: none;
    padding: 10px 18px;
    background: rgba(15, 15, 15, 0.9);
    border: 2px solid #c99b4b;
    border-radius: 6px;
    color: #fff0d0;
    font-family: Georgia, serif;
    font-size: 16px;
    z-index: 1000;
    pointer-events: none;
    transform: translateX(-50%);
`;

document.body.appendChild(kingAlexHint);

// CHECK DISTANCE BETWEEN PLAYER AND KING
function updateKingAlexProximity(playerElement) {

    if (
        document.getElementById("castleInteriorScreen").hidden ||
        !alexCastleNPC
    ) {
        kingAlexNearby = false;
        kingAlexHint.style.display = "none";
        return;
    }

    const playerRect = playerElement.getBoundingClientRect();
    const kingRect = alexCastleNPC.getBoundingClientRect();

    const distance = Math.hypot(
        (playerRect.left + playerRect.width / 2) -
        (kingRect.left + kingRect.width / 2),

        (playerRect.top + playerRect.height / 2) -
        (kingRect.top + kingRect.height / 2)
    );

    kingAlexNearby = distance < 160;

    if (kingAlexNearby && !kingAlexDialogueOpen) {

        kingAlexHint.style.display = "block";
        kingAlexHint.style.left =
            `${kingRect.left + kingRect.width / 2}px`;

        kingAlexHint.style.top =
            `${kingRect.top - 45}px`;

    } else {

        kingAlexHint.style.display = "none";

    }
}


// KINGDOM GUARD RPG DIALOGUE
const guardDialogueChoices = document.createElement("div");

guardDialogueChoices.id = "guardDialogueChoices";

guardDialogueChoices.style.cssText = `
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: 15px;
`;

const guardDialogue = {
    start: {
        text: "Halt, traveler! What brings you to our kingdom?",
        choices: [
            {
                text: "I wish to enter the kingdom.",
                next: "enter"
            },
            {
                text: "What happened here?",
                next: "history"
            },
            {
                text: "Who are you?",
                next: "identity"
            },
            {
                text: "Never mind. Goodbye.",
                next: "exit"
            }
        ]
    },

    enter: {
        text: "The kingdom welcomes travelers, but you must first speak with the king inside the castle.",
        choices: [
            {
                text: "Where can I find the king?",
                next: "king"
            },
            {
                text: "Thank you, guard.",
                next: "exit"
            }
        ]
    },

    history: {
        text: "Our kingdom has faced many troubles. Strange events have been occurring beyond these walls.",
        choices: [
            {
                text: "What kind of strange events?",
                next: "mystery"
            },
            {
                text: "I see. Thank you.",
                next: "exit"
            }
        ]
    },

    identity: {
        text: "I am one of the royal guards. My duty is to protect this kingdom and its people.",
        choices: [
            {
                text: "You have an important duty.",
                next: "exit"
            }
        ]
    },

    king: {
        text: "Follow the path ahead and enter the castle. You will find King Alex inside.",
        choices: [
            {
                text: "Understood. Thank you!",
                next: "exit"
            }
        ]
    },

    mystery: {
        text: "I cannot reveal everything. Perhaps the king knows more about what is happening.",
        choices: [
            {
                text: "I'll speak with the king.",
                next: "exit"
            }
        ]
    },

    exit: {
        text: "May your journey be safe, traveler.",
        choices: []
    }
};

// CREATE PLAYER CHOICE BUTTONS
const guardDialogueBox = document.getElementById("heroDialogue");


let kingdomGuardNearby = false;
let kingdomGuardDialogueOpen = false;

// CREATE INTERACTION PROMPT
const kingdomGuardHint = document.createElement("div");

kingdomGuardHint.textContent = "E — TALK TO GUARD";

kingdomGuardHint.style.cssText = `
    position: fixed;
    display: none;
    padding: 10px 18px;
    background: rgba(15, 15, 15, 0.9);
    border: 2px solid #c99b4b;
    border-radius: 6px;
    color: #fff0d0;
    font-family: Georgia, serif;
    font-size: 16px;
    z-index: 1000;
    pointer-events: none;
    transform: translateX(-50%);
`;

document.body.appendChild(kingdomGuardHint);

// CHECK DISTANCE BETWEEN PLAYER AND GUARD
function updateKingdomGuardProximity(playerElement) {

   

    if (!kingdomGuardNPC || kingdomGuardNPC.hidden) {
        kingdomGuardNearby = false;
        kingdomGuardHint.style.display = "none";
        return;
    }

    const playerRect = playerElement.getBoundingClientRect();
    const guardRect = kingdomGuardNPC.getBoundingClientRect();

    const distance = Math.hypot(
        (playerRect.left + playerRect.width / 2) -
        (guardRect.left + guardRect.width / 2),

        (playerRect.top + playerRect.height / 2) -
        (guardRect.top + guardRect.height / 2)
    );

    kingdomGuardNearby = distance < 160;

    if (kingdomGuardNearby && !kingdomGuardDialogueOpen) {

        kingdomGuardHint.style.display = "block";

        kingdomGuardHint.style.left =
            `${guardRect.left + guardRect.width / 2}px`;

        kingdomGuardHint.style.top =
            `${guardRect.top - 45}px`;

    } else {

        kingdomGuardHint.style.display = "none";

    }
}

 // CHECK DISTANCE BETWEEN PLAYER AND TIN
let tinSmileNearby = false;

function updateTinSmileProximity(playerElement) {

    if (document.getElementById("smileWorldScreen").hidden) {
        tinSmileNearby = false;
        talkToTinHint.hidden = true;
        return;
    }

    const playerRect = playerElement.getBoundingClientRect();
    const tinRect = tinSmileNPC.getBoundingClientRect();

    const distance = Math.hypot(
        (playerRect.left + playerRect.width / 2) -
        (tinRect.left + tinRect.width / 2),

        (playerRect.top + playerRect.height / 2) -
        (tinRect.top + tinRect.height / 2)
    );

    tinSmileNearby = distance < 160;

    talkToTinHint.hidden = !tinSmileNearby;

    if (tinSmileNearby) {
        talkToTinHint.style.position = "fixed";
        talkToTinHint.style.left =
            `${tinRect.left + tinRect.width / 2}px`;

        talkToTinHint.style.top =
            `${tinRect.top - 40}px`;
    }
}

const babaMasterLines = [
    "Welcome, traveler. I have been waiting for your arrival.",
    "You have journeyed through many lands and faced difficult challenges.",
    "Alex, Andrew, and Tin each shared a piece of the mystery.",
    "You have finally reached the place where all their clues come together.",
    "Baba Nam Kevalam is more than just a mysterious name.",
    "It carries a message: Love is all there is.",
    "Remember this message, traveler. Let it guide your journey.",
    "Your final challenge begins now. Are you ready?"
];

// SHOW FINAL ENDING SCENE
function showFinalEnding() {
    // Close Baba Master's dialogue
    babaMasterDialogue.style.display = "none";
    babaMasterDialogueOpen = false;

    // Hide Baba Nam Kevalam World
    document.getElementById("babaNamKevalamScreen").hidden = true;

    // Show the final ending screen
    document.getElementById("finalEndingScreen").hidden = false;

    // PLAY FINAL ENDING MUSIC
    playWorldMusic(endingMusic);
}

// RETURN TO MAIN MENU
document.getElementById("returnToMainMenuButton").addEventListener("click", () => {
    // Stop ending music
    endingMusic.pause();
    endingMusic.currentTime = 0;

    // Hide ending screen
    document.getElementById("finalEndingScreen").hidden = true;

    // Show main menu
    document.querySelector(".main-menu").hidden = false;
});

let currentBabaDialogue = 0;

nextBabaDialogueButton.addEventListener("click", () => {

    currentBabaDialogue++;

    if (currentBabaDialogue >= babaMasterLines.length) {
    // COMPLETE THE FINAL QUEST
    const reward = completeQuest("baba_final_01");

    if (reward !== false) {
        addXP(reward);
        document.dispatchEvent(new Event("questUpdated"));
        alert(`FINAL QUEST COMPLETED! You received ${reward} XP!`);
    }

    babaMasterDialogue.style.display = "none";
    babaMasterDialogueOpen = false;
    currentBabaDialogue = 0;

    // SHOW THE FINAL ENDING
    showFinalEnding();

    return;
}

    babaMasterDialogueText.textContent =
        babaMasterLines[currentBabaDialogue];

});

let gameMovementFrame = null;
let lastGameMoveTime = 0;

// GAME WORLD ELEMENT
const gameWorld = document.getElementById("gameWorld");

// KINGDOM SCREEN REFERENCES
const kingdomScreen = document.getElementById("kingdomScreen");
const kingdomWorld = document.querySelector(".kingdom-world");

// ANDREW ZOMBIE BOSS
const andrewZombieBoss = document.getElementById("andrewZombieBoss");

// ANDREW BOSS STATE
let andrewHealth = 100;
let andrewIsChasing = false;
let andrewIsAttacking = false;
let andrewIsDefeated = false;
let hasAndrewIntroductionPlayed = false;

// UPDATE ANDREW BOSS HEALTH BAR
// UPDATE ANDREW BOSS HEALTH BAR
function updateAndrewHealthBar() {

    const healthFill = document.getElementById("andrewBossHealthFill");
    const healthText = document.getElementById("andrewBossHealthText");

    const healthPercentage = (andrewHealth / 100) * 100;

    healthFill.style.width = healthPercentage + "%";

    healthText.textContent = `${andrewHealth} / 100`;
}

// INITIALIZE ANDREW BOSS HEALTH BAR
updateAndrewHealthBar();

// ANDREW ATTACK COOLDOWN
let andrewLastAttackTime = 0;
const andrewAttackCooldown = 1500;

// MOVE THE SAME CHARACTER WORLD INTO THE KINGDOM
function moveCharactersToKingdom() {
    kingdomWorld.appendChild(gameWorld);
}

// LISTEN WHEN PLAYER ENTERS KING'S KINGDOM
document.addEventListener("enterKingdom", () => {
    moveCharactersToKingdom();
});

// LISTEN WHEN PLAYER ENTERS MYSTERIOUS FOREST RUINS
document.addEventListener("enterMysteriousForestRuins", () => {

    document.getElementById("storyScreen").hidden = true;

    const ruinsScreen = document.getElementById("mysteriousForestRuinsScreen");
    const ruinsWorld = document.getElementById("mysteriousForestRuinsWorld");

    ruinsWorld.appendChild(gameWorld);

    ruinsScreen.hidden = false;

    gameKeys.clear();

});

// CHARACTER ANIMATION CONTROLLER

function updateCharacterAnimation(element, dx, dy) {

    const directions = [
        "walk-down",
        "walk-up",
        "walk-left",
        "walk-right"
    ];

    // STOP WALKING AND RETURN TO IDLE
    if (dx === 0 && dy === 0) {

        element.classList.remove("walking", ...directions);

        return;
    }

    // DETERMINE WALKING DIRECTION
    let nextDirection;

    if (Math.abs(dx) > Math.abs(dy)) {
        nextDirection = dx < 0 ? "walk-left" : "walk-right";
    } else {
        nextDirection = dy < 0 ? "walk-up" : "walk-down";
    }

    // CHANGE DIRECTION ONLY WHEN NECESSARY
    if (!element.classList.contains(nextDirection)) {

        element.classList.remove(...directions);

        element.classList.add(nextDirection);
    }

    // START WALKING ANIMATION ONLY ONCE
    if (!element.classList.contains("walking")) {
        element.classList.add("walking");
    }
}



// KINGDOM COLLISION DETECTION
function isKingdomCollision(x, y, width, height) {

    const obstacles = [
        // Left barrels
        { x: 0.04, y: 0.56, w: 0.14, h: 0.19 },

        // Left stone pillars and wall
        { x: 0.16, y: 0.25, w: 0.09, h: 0.36 },
        { x: 0.26, y: 0.20, w: 0.12, h: 0.38 },

        // Castle side structures
        { x: 0.43, y: 0.25, w: 0.09, h: 0.23 },
        { x: 0.68, y: 0.25, w: 0.10, h: 0.23 },

        // Right notice board and pillar
        { x: 0.74, y: 0.38, w: 0.11, h: 0.25 },
        { x: 0.84, y: 0.20, w: 0.09, h: 0.40 },

        // Right market stall
        { x: 0.90, y: 0.20, w: 0.10, h: 0.50 }
    ];

    const worldWidth = gameWorld.clientWidth;
    const worldHeight = gameWorld.clientHeight;

    const hitboxWidth = width * 0.45;
    const hitboxHeight = height * 0.20;

    const hitboxX = x + (width - hitboxWidth) / 2;
    const hitboxY = y + height - hitboxHeight;

    return obstacles.some(obstacle => {

        const left = obstacle.x * worldWidth;
        const top = obstacle.y * worldHeight;
        const right = left + obstacle.w * worldWidth;
        const bottom = top + obstacle.h * worldHeight;

        return (
            hitboxX < right &&
            hitboxX + hitboxWidth > left &&
            hitboxY < bottom &&
            hitboxY + hitboxHeight > top
        );
    });
}


// CASTLE INTERIOR COLLISION DETECTION
function isCastleCollision(x, y, width, height) {

    const obstacles = [
        // Left bookshelf
        { x: 0.00, y: 0.43, w: 0.10, h: 0.30 },

        // Right bookshelf
        { x: 0.90, y: 0.43, w: 0.10, h: 0.30 },

        // Left pillars
        { x: 0.25, y: 0.05, w: 0.07, h: 0.48 },

        // Right pillars
        { x: 0.68, y: 0.05, w: 0.07, h: 0.48 },

        // Throne and upper platform
        { x: 0.39, y: 0.20, w: 0.22, h: 0.22 },

        // Staircase upper section
        { x: 0.34, y: 0.43, w: 0.32, h: 0.12 }
    ];

    const worldWidth = gameWorld.clientWidth;
    const worldHeight = gameWorld.clientHeight;

    const hitboxWidth = width * 0.45;
    const hitboxHeight = height * 0.20;

    const hitboxX = x + (width - hitboxWidth) / 2;
    const hitboxY = y + height - hitboxHeight;

    return obstacles.some(obstacle => {

        const left = obstacle.x * worldWidth;
        const top = obstacle.y * worldHeight;
        const right = left + obstacle.w * worldWidth;
        const bottom = top + obstacle.h * worldHeight;

        return (
            hitboxX < right &&
            hitboxX + hitboxWidth > left &&
            hitboxY < bottom &&
            hitboxY + hitboxHeight > top
        );
    });
}

// ZOMBIE LAND ROAD BOUNDARY
function isInsideZombieRoad(x, y, width, height) {

    const worldWidth = gameWorld.clientWidth;
    const worldHeight = gameWorld.clientHeight;

    // Walkable asphalt area
    const roadPoints = [
    [0.00, 0.72],
    [1.00, 0.72],
    [1.00, 1.00],
    [0.00, 1.00]
];

    const playerX = (x + width / 2) / worldWidth;
    const playerY = (y + height * 0.92) / worldHeight;

    let inside = false;

    for (
        let i = 0, j = roadPoints.length - 1;
        i < roadPoints.length;
        j = i++
    ) {
        const xi = roadPoints[i][0];
        const yi = roadPoints[i][1];
        const xj = roadPoints[j][0];
        const yj = roadPoints[j][1];

        const intersect =
            ((yi > playerY) !== (yj > playerY)) &&
            (playerX < (xj - xi) * (playerY - yi) / (yj - yi) + xi);

        if (intersect) inside = !inside;
    }

    return inside;
}

// SECRET FOREST PATH INTERACTION
const secretPathEntrance = document.getElementById("secretPathEntrance");

let secretPathNearby = false;

const secretPathHint = document.createElement("div");

secretPathHint.textContent = "E — ENTER SECRET PATH";

secretPathHint.style.cssText = `
    position: fixed;
    display: none;
    padding: 10px 18px;
    background: rgba(15, 15, 15, 0.9);
    border: 2px solid #c99b4b;
    border-radius: 6px;
    color: #fff0d0;
    font-family: Georgia, serif;
    font-size: 16px;
    z-index: 1000;
    pointer-events: none;
    transform: translateX(-50%);
`;

document.body.appendChild(secretPathHint);

function updateSecretPathProximity(playerElement) {

    if (kingdomScreen.hidden || !secretPathEntrance) {
        secretPathNearby = false;
        secretPathHint.style.display = "none";
        return;
    }

    const playerRect = playerElement.getBoundingClientRect();
    const pathRect = secretPathEntrance.getBoundingClientRect();

    const distance = Math.hypot(
        (playerRect.left + playerRect.width / 2) -
        (pathRect.left + pathRect.width / 2),

        (playerRect.top + playerRect.height / 2) -
        (pathRect.top + pathRect.height / 2)
    );

    secretPathNearby = distance < 140;

    if (secretPathNearby) {
        secretPathHint.style.display = "block";
        secretPathHint.style.left =
            `${pathRect.left + pathRect.width / 2}px`;
        secretPathHint.style.top =
            `${pathRect.top - 45}px`;
    } else {
        secretPathHint.style.display = "none";
    }
}

// SMILE WORLD ENTRANCE INTERACTION
const smileWorldEntrance = document.getElementById("smileWorldEntrance");

let smileWorldEntranceNearby = false;

const smileWorldEntranceHint = document.createElement("div");

smileWorldEntranceHint.textContent = "E — ENTER SMILE WORLD";

smileWorldEntranceHint.style.cssText = `
    position: fixed;
    display: none;
    padding: 10px 18px;
    background: rgba(15, 15, 15, 0.9);
    border: 2px solid #c99b4b;
    border-radius: 6px;
    color: #fff0d0;
    font-family: Georgia, serif;
    font-size: 16px;
    z-index: 1000;
    pointer-events: none;
    transform: translateX(-50%);
`;

document.body.appendChild(smileWorldEntranceHint);

function updateSmileWorldEntranceProximity(playerElement) {

    if (kingdomScreen.hidden || !smileWorldEntrance) {
        smileWorldEntranceNearby = false;
        smileWorldEntranceHint.style.display = "none";
        return;
    }

    const playerRect = playerElement.getBoundingClientRect();
    const entranceRect = smileWorldEntrance.getBoundingClientRect();

    const distance = Math.hypot(
        (playerRect.left + playerRect.width / 2) -
        (entranceRect.left + entranceRect.width / 2),
        (playerRect.top + playerRect.height / 2) -
        (entranceRect.top + entranceRect.height / 2)
    );

    smileWorldEntranceNearby = distance < 180;

    if (smileWorldEntranceNearby) {
        smileWorldEntranceHint.style.display = "block";
        smileWorldEntranceHint.style.left =
            `${entranceRect.left + entranceRect.width / 2}px`;
        smileWorldEntranceHint.style.top =
            `${entranceRect.top - 45}px`;
    } else {
        smileWorldEntranceHint.style.display = "none";
    }
}


// ANCIENT RUINS ENTRANCE INTERACTION
const ancientRuinsEntrance =
    document.getElementById("enterAncientRuinsButton");

let ancientRuinsEntranceNearby = false;

const ancientRuinsEntranceHint = document.createElement("div");

ancientRuinsEntranceHint.textContent = "E — ENTER RUINS WORLD";

ancientRuinsEntranceHint.style.cssText = `
    position: fixed;
    display: none;
    padding: 10px 18px;
    background: rgba(15, 15, 15, 0.9);
    border: 2px solid #8fcf72;
    border-radius: 6px;
    color: #e5ffd8;
    font-family: Georgia, serif;
    font-size: 16px;
    z-index: 1000;
    pointer-events: none;
    transform: translateX(-50%);
`;

document.body.appendChild(ancientRuinsEntranceHint);

function updateAncientRuinsEntranceProximity(playerElement) {

    if (kingdomScreen.hidden || !ancientRuinsEntrance) {
        ancientRuinsEntranceNearby = false;
        ancientRuinsEntranceHint.style.display = "none";
        return;
    }

    const playerRect = playerElement.getBoundingClientRect();
    const entranceRect = ancientRuinsEntrance.getBoundingClientRect();

    const distance = Math.hypot(
        (playerRect.left + playerRect.width / 2) -
        (entranceRect.left + entranceRect.width / 2),
        (playerRect.top + playerRect.height / 2) -
        (entranceRect.top + entranceRect.height / 2)
    );

    ancientRuinsEntranceNearby = distance < 180;

    if (ancientRuinsEntranceNearby) {
        ancientRuinsEntranceHint.style.display = "block";
        ancientRuinsEntranceHint.style.left =
            `${entranceRect.left + entranceRect.width / 2}px`;
        ancientRuinsEntranceHint.style.top =
            `${entranceRect.top - 45}px`;
    } else {
        ancientRuinsEntranceHint.style.display = "none";
    }
}


// LOST TRAVELER PROXIMITY
let lostTravelerNearby = false;

const lostTravelerHint =
    document.getElementById("lostTravelerHint");

function updateLostTravelerProximity(playerElement) {
    const secretForestScreen =
        document.getElementById("secretForestScreen");

    const lostTraveler =
        document.getElementById("lostTraveler");

    if (secretForestScreen.hidden || !lostTraveler) {
        lostTravelerNearby = false;
        lostTravelerHint.style.display = "none";
        return;
    }

    const playerRect = playerElement.getBoundingClientRect();
    const travelerRect = lostTraveler.getBoundingClientRect();

    const distance = Math.hypot(
        (playerRect.left + playerRect.width / 2) -
        (travelerRect.left + travelerRect.width / 2),
        (playerRect.top + playerRect.height / 2) -
        (travelerRect.top + travelerRect.height / 2)
    );

    lostTravelerNearby = distance < 130;
    lostTravelerHint.style.display =
        lostTravelerNearby ? "block" : "none";
}

// IRON SWORD TRAVELER PROXIMITY
let ironSwordTravelerNearby = false;
let ironSwordClaimed = false;

const ironSwordTravelerHint =
    document.getElementById("ironSwordTravelerHint");

function updateIronSwordTravelerProximity(playerElement) {

    const ruinsScreen =
        document.getElementById("mysteriousForestRuinsScreen");

    const traveler =
        document.getElementById("ironSwordTraveler");

    if (ruinsScreen.hidden || !traveler) {
        ironSwordTravelerNearby = false;
        ironSwordTravelerHint.style.display = "none";
        return;
    }

    const playerRect = playerElement.getBoundingClientRect();
    const travelerRect = traveler.getBoundingClientRect();

    const distance = Math.hypot(
        (playerRect.left + playerRect.width / 2) -
        (travelerRect.left + travelerRect.width / 2),
        (playerRect.top + playerRect.height / 2) -
        (travelerRect.top + travelerRect.height / 2)
    );

    ironSwordTravelerNearby = distance < 130;

    ironSwordTravelerHint.style.display =
        ironSwordTravelerNearby ? "block" : "none";
}

// ZOMBIE LAND HIDDEN PATH
const zombiePathEntrance =
    document.getElementById("zombiePathEntrance");

const zombiePathHint =
    document.getElementById("zombiePathHint");

let zombiePathUnlocked = false;
let zombiePathNearby = false;

function updateZombiePathProximity(playerElement) {
    const secretForestScreen =
        document.getElementById("secretForestScreen");

    if (
        secretForestScreen.hidden ||
        !zombiePathUnlocked ||
        !zombiePathEntrance
    ) {
        zombiePathNearby = false;
        if (zombiePathHint) zombiePathHint.style.display = "none";
        return;
    }

    const playerRect = playerElement.getBoundingClientRect();
    const pathRect = zombiePathEntrance.getBoundingClientRect();

    const distance = Math.hypot(
        (playerRect.left + playerRect.width / 2) -
        (pathRect.left + pathRect.width / 2),
        (playerRect.top + playerRect.height / 2) -
        (pathRect.top + pathRect.height / 2)
    );

    zombiePathNearby = distance < 150;

    if (zombiePathHint) {
        zombiePathHint.style.display =
            zombiePathNearby ? "block" : "none";
    }
}

// CHARACTER FOLLOW MOVEMENT
function updateGameMovement(timestamp) {

    if (
        storyScreen.hidden &&
        kingdomScreen.hidden &&
        document.getElementById("secretForestScreen").hidden &&
        document.getElementById("mysteriousForestRuinsScreen").hidden &&
        document.getElementById("ancientRuinsScreen").hidden &&
        document.getElementById("castleInteriorScreen").hidden &&
        document.getElementById("zombieLandScreen").hidden &&
        document.getElementById("smileWorldScreen").hidden &&
        document.getElementById("babaNamKevalamScreen").hidden
    ) {
        gameKeys.clear();
        gameMovementFrame = null;
        lastGameMoveTime = 0;
        return;
    }

    const deltaTime = lastGameMoveTime
        ? Math.min((timestamp - lastGameMoveTime) / 1000, 0.05)
        : 0;

    lastGameMoveTime = timestamp;

    let dx = 0;
    let dy = 0;

    if (gameKeys.has("w") || gameKeys.has("arrowup")) dy -= 1;
    if (gameKeys.has("s") || gameKeys.has("arrowdown")) dy += 1;
    if (gameKeys.has("a") || gameKeys.has("arrowleft")) dx -= 1;
    if (gameKeys.has("d") || gameKeys.has("arrowright")) dx += 1;

    const activeElement = activeCharacter === 1
        ? characterOne
        : characterTwo;

    updateKingdomGuardProximity(activeElement);
    updateTinSmileProximity(activeElement);
    updateKingAlexProximity(activeElement);
    updateSecretPathProximity(activeElement);
    updateSmileWorldEntranceProximity(activeElement);
    updateAncientRuinsEntranceProximity(activeElement);
    updateLostTravelerProximity(activeElement);
    updateIronSwordTravelerProximity(activeElement);
    updateZombiePathProximity(activeElement);

    if (dx === 0 && dy === 0) {
        updateCharacterAnimation(activeElement, 0, 0);
        gameMovementFrame = null;
        lastGameMoveTime = 0;
        return;
    }

    const length = Math.hypot(dx, dy);
    dx /= length;
    dy /= length;

    updateCharacterAnimation(activeElement, dx, dy);

    const activeX = activeCharacter === 1
        ? characterOneX
        : characterTwoX;

    const activeY = activeCharacter === 1
        ? characterOneY
        : characterTwoY;

    const maxX = gameWorld.clientWidth - activeElement.offsetWidth;
    const maxY = gameWorld.clientHeight - activeElement.offsetHeight - 25;

    let newX = activeX + dx * gameMoveSpeed * deltaTime;
    let newY = activeY + dy * gameMoveSpeed * deltaTime;

    if (isAutoWalking && dy < 0 && autoWalkTargetY !== null) {
        if (newY <= autoWalkTargetY) {
            newY = autoWalkTargetY;
            gameKeys.delete("w");
            autoWalkTargetY = null;
            isAutoWalking = false;
        }
    }

    newY = Math.max(0, Math.min(newY, maxY));

    // KINGDOM COLLISION CHECK
    if (!kingdomScreen.hidden) {
        if (isKingdomCollision(
            newX, activeY,
            activeElement.offsetWidth,
            activeElement.offsetHeight
        )) {
            newX = activeX;
        }

        if (isKingdomCollision(
            newX, newY,
            activeElement.offsetWidth,
            activeElement.offsetHeight
        )) {
            newY = activeY;
        }
    }

    // CASTLE COLLISION CHECK
    const castleInteriorScreen =
        document.getElementById("castleInteriorScreen");

    if (!castleInteriorScreen.hidden) {
        if (isCastleCollision(
            newX, activeY,
            activeElement.offsetWidth,
            activeElement.offsetHeight
        )) {
            newX = activeX;
        }

        if (isCastleCollision(
            newX, newY,
            activeElement.offsetWidth,
            activeElement.offsetHeight
        )) {
            newY = activeY;
        }
    }

    // ZOMBIE LAND ROAD BOUNDARY CHECK
    if (!document.getElementById("zombieLandScreen").hidden) {
        if (!isInsideZombieRoad(
            newX,
            newY,
            activeElement.offsetWidth,
            activeElement.offsetHeight
        )) {
            newX = activeX;
            newY = activeY;
        }
    }

    if (activeCharacter === 1) {
        characterOneX = newX;
        characterOneY = newY;
    } else {
        characterTwoX = newX;
        characterTwoY = newY;
    }

    activeElement.style.left = newX + "px";
    activeElement.style.top = newY + "px";
    activeElement.style.bottom = "auto";

    // KINGDOM STAIRCASE PERSPECTIVE EFFECT
    if (!kingdomScreen.hidden) {
        const verticalProgress = Math.max(
            0,
            Math.min(newY / maxY, 1)
        );

        const characterScale = 0.82 + (verticalProgress * 0.18);

        activeElement.style.transformOrigin = "bottom center";
        activeElement.style.scale = characterScale;
    } else {
        activeElement.style.scale = "1";
    }

    // CHECK DISTANCE TO BABA MASTER
    if (!document.getElementById("babaNamKevalamScreen").hidden) {
        const playerRect = activeElement.getBoundingClientRect();
        const babaRect = babaMasterNPC.getBoundingClientRect();

        const distance = Math.hypot(
            (playerRect.left + playerRect.width / 2) -
            (babaRect.left + babaRect.width / 2),
            (playerRect.top + playerRect.height / 2) -
            (babaRect.top + babaRect.height / 2)
        );

        babaMasterNearby = distance < 150;
    }

    gameMovementFrame = requestAnimationFrame(updateGameMovement);
}

// AUTOMATIC WALKING FOR STORY EVENTS
document.addEventListener("playerAutoWalk", function(event) {
    const directionKey =
        event.detail?.direction === "up" ? "w" : null;

    if (!directionKey) return;

    const activeElement =
        activeCharacter === 1 ? characterOne : characterTwo;

        // Center the character on the forest path
const centeredX =
    (gameWorld.clientWidth - activeElement.offsetWidth) / 2;

if (activeCharacter === 1) {
    characterOneX = centeredX;
} else {
    characterTwoX = centeredX;
}

activeElement.style.left = `${centeredX}px`;

    gameKeys.clear();
    gameKeys.add(directionKey);

    // Stop around 70% of the screen height (character's feet)
    autoWalkTargetY = Math.max(
        0,
        Math.round(
            gameWorld.clientHeight * 0.70 -
            activeElement.offsetHeight
        )
    );

    isAutoWalking = true;

    if (gameMovementFrame === null) {
        lastGameMoveTime = 0;
        gameMovementFrame = requestAnimationFrame(updateGameMovement);
    }
});

// GAME WORLD KEYBOARD CONTROLS
document.addEventListener("keydown", function(event) {

    if (!event.key) return;

    const key = event.key.toLowerCase();

    const movementKeys = [
        "w", "a", "s", "d",
        "arrowup", "arrowdown",
        "arrowleft", "arrowright"
    ];

    if (!movementKeys.includes(key)) return;

    
if (
    storyScreen.hidden &&
    kingdomScreen.hidden &&
    document.getElementById("ancientRuinsScreen").hidden &&
    document.getElementById("castleInteriorScreen").hidden &&
    document.getElementById("zombieLandScreen").hidden &&
    document.getElementById("smileWorldScreen").hidden &&
    document.getElementById("babaNamKevalamScreen").hidden &&
    document.getElementById("secretForestScreen").hidden &&
    document.getElementById("mysteriousForestRuinsScreen").hidden
) return;


event.preventDefault();

gameKeys.add(key);

if (gameMovementFrame === null) {
    lastGameMoveTime = 0;
    gameMovementFrame = requestAnimationFrame(updateGameMovement);
}
});

// RELEASE MOVEMENT KEYS
document.addEventListener("keyup", function(event) {

    if (!event.key) return;

    gameKeys.delete(event.key.toLowerCase());

});

// CLEAR KEYS WHEN WINDOW LOSES FOCUS
window.addEventListener("blur", function() {
    gameKeys.clear();
});

function switchCharacter() {

    // SWITCH ACTIVE CHARACTER
    activeCharacter = activeCharacter === 1 ? 2 : 1;

    // UPDATE ACTIVE PLAYER DATA
    setActiveCharacter(
        activeCharacter === 1 ? "Barak" : "Baste"
    );

    if (activeCharacter === 1) {

        characterOne.classList.add("active-character");
        characterOne.classList.remove("companion-character");

        characterTwo.classList.remove("active-character");
        characterTwo.classList.add("companion-character");

    } else {

        characterTwo.classList.add("active-character");
        characterTwo.classList.remove("companion-character");

        characterOne.classList.remove("active-character");
        characterOne.classList.add("companion-character");

    }

    // REFRESH ACTIVE CHARACTER'S STATUS AND LEVEL
    updateGameDisplay();

}

let heroX = 0;
let heroY = 0;

// HERO DIALOGUE ELEMENTS
const heroDialogue = document.getElementById("heroDialogue");
const heroDialogueText = document.getElementById("heroDialogueText");
const nextDialogueButton = document.getElementById("nextDialogueButton");
// INSERT GUARD CHOICES INTO DIALOGUE BOX
guardDialogueBox.insertBefore(
    guardDialogueChoices,
    nextDialogueButton

);




// DISPLAY GUARD DIALOGUE AND PLAYER CHOICES
function showGuardDialogueNode(nodeId) {

    const node = guardDialogue[nodeId];

    if (!node) return;

    heroDialogueText.textContent = node.text;

    guardDialogueChoices.innerHTML = "";

    // Hide the normal dialogue button
    nextDialogueButton.style.display = "none";

    // CREATE PLAYER CHOICES
    node.choices.forEach(choice => {

        const button = document.createElement("button");

        button.textContent = choice.text;

        button.style.cssText = `
            padding: 10px 15px;
            background: #29231b;
            border: 1px solid #c99b4b;
            color: #fff0d0;
            font-family: Georgia, serif;
            font-size: 14px;
            cursor: pointer;
            text-align: left;
        `;

        button.addEventListener("click", () => {

            showGuardDialogueNode(choice.next);

        });

        guardDialogueChoices.appendChild(button);

    });

    // CLOSE CONVERSATION WHEN THERE ARE NO MORE CHOICES
    if (node.choices.length === 0) {

        const closeButton = document.createElement("button");

        closeButton.textContent = "GOODBYE";

        closeButton.style.cssText = `
            padding: 10px 15px;
            background: #65451f;
            border: 1px solid #c99b4b;
            color: white;
            cursor: pointer;
        `;

        closeButton.addEventListener("click", closeGuardDialogue);

        guardDialogueChoices.appendChild(closeButton);

    }

}


// CLOSE GUARD CONVERSATION
function closeGuardDialogue() {

    heroDialogue.style.display = "none";

    guardDialogueChoices.innerHTML = "";

    nextDialogueButton.style.display = "";

    kingdomGuardDialogueOpen = false;

    currentDialogueMode = "hero";

    startGuardIdleAnimation();

}




// HERO DIALOGUE LINES
const heroDialogueLines = [
    "Huh...? Where am I? This place looks unfamiliar...",
    "I remember walking somewhere, but how did I end up here?",
    "I should explore this place and find out what happened."
];

// ANDREW DEFEAT DIALOGUE
const andrewDefeatDialogueLines = [
    "You defeated me... I never thought you would make it this far.",
    "If you are searching for Baba Nam Kevalam, you must find Tin.",
    "Tin is waiting for you in Smile World. That is where your next journey begins."
];

// ANDREW INTRODUCTION DIALOGUE
const andrewIntroDialogueLines = [
    "So, you're the traveler Alex sent here...",
    "I am Andrew, the guardian of Zombie Land.",
    "I know you're searching for Baba Nam Kevalam.",
    "But finding its secrets won't be easy.",
    "If you want to continue your journey, you must prove your courage first.",
    "Prepare yourself, traveler!"
];

// ANDREW'S 3-QUESTION CHALLENGE
const andrewChallengeQuestions = [
    {
        question: "What does Baba Nam Kevalam mean?",
        answers: [
            "Love is all there is",
            "Knowledge is power",
            "Time is precious"
        ],
        correct: 0
    },
    {
        question: "Who is the King of the Kingdom?",
        answers: [
            "Andrew",
            "Alex",
            "Tin"
        ],
        correct: 1
    },
    {
        question: "Where does Andrew live?",
        answers: [
            "Smile World",
            "Mysterious Forest",
            "Zombie Land"
        ],
        correct: 2
    }
];

let currentAndrewQuestion = 0;
let andrewChallengeActive = false;
let andrewChallengeCompleted = false;

// CREATE ANDREW QUIZ PANEL
const andrewQuizPanel = document.createElement("div");

andrewQuizPanel.id = "andrewQuizPanel";

andrewQuizPanel.style.cssText = `
    display: none;
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: min(600px, 90%);
    padding: 30px;
    background: #160d0d;
    border: 3px solid #a83232;
    border-radius: 12px;
    color: white;
    z-index: 999999;
    font-family: Georgia, serif;
    text-align: center;
`;

document.body.appendChild(andrewQuizPanel);

// SHOW CURRENT QUESTION
function showAndrewChallengeQuestion() {
    const item = andrewChallengeQuestions[currentAndrewQuestion];

    andrewQuizPanel.innerHTML = "";

    const heading = document.createElement("h2");
    heading.textContent =
        `ANDREW'S CHALLENGE (${currentAndrewQuestion + 1}/3)`;

    const question = document.createElement("p");
    question.textContent = item.question;

    andrewQuizPanel.append(heading, question);

    item.answers.forEach((answer, index) => {
        const button = document.createElement("button");

        button.textContent = answer;

        button.style.cssText = `
            display: block;
            width: 100%;
            margin: 10px 0;
            padding: 14px;
            background: #512020;
            color: white;
            border: 2px solid #c99b4b;
            border-radius: 6px;
            cursor: pointer;
            font-size: 16px;
        `;

        button.addEventListener("click", () => {
            if (index !== item.correct) {
                question.textContent =
                    "Incorrect! Try again.";
                return;
            }

            currentAndrewQuestion++;

            if (
                currentAndrewQuestion >=
                andrewChallengeQuestions.length
            ) {
                andrewQuizPanel.style.display = "none";
                andrewChallengeCompleted = true;

                andrewIsChasing = false;
                andrewIsAttacking = false;

                startAndrewChasingLoop();
                return;
            }

            showAndrewChallengeQuestion();
        });

        andrewQuizPanel.appendChild(button);
    });
}

let currentDialogueIndex = 0;

let dialogueInterval = null;
let currentCharacterIndex = 0;
let isTypingDialogue = false;
let currentDialogueMode = "hero";

// GAME BUTTONS
const startButton = document.getElementById("startButton");
const continueButton = document.getElementById("continueButton");
const saveGameButton = document.getElementById("saveGameButton");
const kingdomSaveGameButton = document.getElementById("kingdomSaveGameButton");
const questToggleButton = document.getElementById("questToggleButton");
const questPanelContent = document.getElementById("questPanelContent");
const questList = document.getElementById("questList");


/* =================================
   QUEST DISPLAY
================================= */


function updateQuestDisplay() {

    const allQuests = getAllQuests();

    questList.innerHTML = "";

    allQuests.forEach(quest => {

        const questItem = document.createElement("div");

        questItem.className = `quest-item quest-${quest.status}`;

questItem.innerHTML = `
    <div class="quest-card-header">
        <h4>${quest.title}</h4>
        <span class="quest-status-badge ${quest.status}">
            ${quest.status.toUpperCase()}
        </span>
    </div>

    <p>${quest.description}</p>

    <div class="quest-objective">
        <strong>OBJECTIVE</strong>
        <p>${quest.objective}</p>
    </div>

    <div class="quest-reward">
        <strong>REWARD</strong>
        <span>⭐ ${quest.rewardXP} XP</span>
    </div>
`;

        questList.appendChild(questItem);

    });

}

document.addEventListener("questUpdated", updateQuestDisplay);

document.addEventListener("kingDialogueFinished", () => {

    const reward = completeQuest("kingdom_01");

    // QUEST REWARD
    if (reward !== false) {
        addXP(reward);
        document.dispatchEvent(new Event("questUpdated"));
    }

    // RESTORE INTERACTION HINT
    const interactHint = document.querySelector(".alex-interact-hint");

    if (
        !document.getElementById("castleInteriorScreen").hidden &&
        interactHint
    ) {
        interactHint.hidden = false;
    }

});


// OPEN AND CLOSE QUEST JOURNAL

// OPEN QUEST JOURNAL - CHAPTER 1
questToggleButton.addEventListener("click", function () {

    questPanelContent.hidden = false;

    questToggleButton.textContent = "📜 CLOSE QUEST JOURNAL";

    updateQuestDisplay();

});




/* =================================
   UPDATE PLAYER DISPLAY
================================= */

function updateGameDisplay() {

    updatePlayerStatus();
    updateInventory();
    updateEquipmentDisplay();
    updateXPDisplay();

}



/* =================================
   LOGIN
================================= */

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (!username || !password) {

        loginMessage.textContent =
            "Please enter your username and password.";

        return;
    }

    loginMessage.textContent = "";

    playerWelcome.textContent = `Welcome, ${username}!`;
    localStorage.setItem("loggedInPlayer", username);
    loginScreen.hidden = true;
    mainMenu.hidden = false;

});

// RESTORE LOGIN SESSION AFTER REFRESH
const savedUsername = localStorage.getItem("loggedInPlayer");

if (savedUsername) {
    playerWelcome.textContent = `Welcome, ${savedUsername}!`;

    loginScreen.hidden = true;
    mainMenu.hidden = false;
}

/* =================================
   UPDATE PLAYER PROFILE
================================= */

function updatePlayerProfile() {

    document.getElementById("profileUsername").textContent =
        playerWelcome.textContent
            .replace("Welcome, ", "")
            .replace("!", "");

    document.getElementById("profileLevel").textContent =
        player.level;

    document.getElementById("profileXP").textContent =
        player.xp;

    document.getElementById("profileHealth").textContent =
        `${player.health}/${player.maxHealth}`;

    document.getElementById("profileStrength").textContent =
        player.strength;

    document.getElementById("profileDefense").textContent =
        player.defense;

}



/* =================================
   START NEW GAME
================================= */

function startGame() {
    mainMenu.hidden = true;
    characterSelectionScreen.hidden = false;

    selectedCharacter = null;

    barakOption.classList.remove("selected");
    basteOption.classList.remove("selected");

    confirmCharacterButton.disabled = true;
}

function startCharacterIntro() {

    // RESET BOTH CHARACTERS
    resetCharacters();

    // ACTIVATE SELECTED CHARACTER
    setActiveCharacter(selectedCharacter);

    // RESET QUESTS
    resetQuestProgress();

    // SHOW CHAPTER TITLE
    characterSelectionScreen.hidden = true;
    adventureIntroScreen.hidden = false;

    // PLAY MENU SOUND
    playSound(menuOpenSound);

    setTimeout(() => {

    const chapterTitle = document.querySelector(".chapter-title");

    if (chapterTitle) {
        chapterTitle.classList.add("fade-out");
    }

    setTimeout(() => {
        beginAdventure();
    }, 700);

}, 3000);
}

// SELECT BARAK
selectBarakButton.addEventListener("click", () => {
    selectedCharacter = "Barak";

    barakOption.classList.add("selected");
    basteOption.classList.remove("selected");

    confirmCharacterButton.disabled = false;
});

// SELECT BASTE
selectBasteButton.addEventListener("click", () => {
    selectedCharacter = "Baste";

    basteOption.classList.add("selected");
    barakOption.classList.remove("selected");

    confirmCharacterButton.disabled = false;
});

// CONFIRM CHARACTER
confirmCharacterButton.addEventListener("click", () => {
    if (!selectedCharacter) return;

   // START KINGDOM MUSIC
playWorldMusic(kingdomMusic);

    characterSelectionScreen.hidden = true;

    // Continue to the existing adventure intro
    startCharacterIntro();
});

// BACK TO MAIN MENU
backToMainMenuFromSelection.addEventListener("click", () => {
    characterSelectionScreen.hidden = true;
    mainMenu.hidden = false;
});

let currentKingNpcId = "alexNPC";

function startKingDialogue(npcId = "alexNPC") {
    currentDialogueMode = "king";
    currentKingNpcId = npcId;

    document.getElementById(currentKingNpcId).classList.add("talking");

    currentDialogueIndex = 0;

    heroDialogue.style.display = "block";
nextDialogueButton.style.display = "block";

    document.getElementById("dialogueName").textContent =
        "Alex - The King";

    showKingDialogueLine(0);
}

function showKingDialogueLine(index) {

    clearInterval(dialogueInterval);

    currentDialogueIndex = index;
    currentCharacterIndex = 0;
    isTypingDialogue = true;

    const currentText = kingDialogue[index].text;

    heroDialogueText.textContent = "";

    nextDialogueButton.textContent = "SKIP ▶";

    dialogueInterval = setInterval(() => {

        heroDialogueText.textContent +=
            currentText[currentCharacterIndex];

        currentCharacterIndex++;

        if (currentCharacterIndex >= currentText.length) {

            clearInterval(dialogueInterval);

            isTypingDialogue = false;

            nextDialogueButton.textContent =
                index === kingDialogue.length - 1
                    ? "FINISH ▶"
                    : "NEXT ▶";

        }

    }, 35);
}

// =================================
// TIN - SMILE DIALOGUE
// =================================

function startTinDialogue() {

    currentDialogueMode = "tin";

    currentDialogueIndex = 0;

    document.getElementById("tinSmileNPC").classList.add("talking");

    heroDialogue.classList.add("smile-menu");
    heroDialogue.style.display = "block";
    nextDialogueButton.style.display = "block";
    document.getElementById("dialogueName").textContent =
        "Tin - Smile";

    showTinDialogueLine(0);
}


function showTinDialogueLine(index) {

    clearInterval(dialogueInterval);

    currentDialogueIndex = index;
    currentCharacterIndex = 0;
    isTypingDialogue = true;

    const currentText = tinDialogue[index].text;

    heroDialogueText.textContent = "";

    nextDialogueButton.textContent = "SKIP ▶";
    nextDialogueButton.style.display = "block";

    dialogueInterval = setInterval(() => {

        heroDialogueText.textContent +=
            currentText[currentCharacterIndex];

        currentCharacterIndex++;

        if (currentCharacterIndex >= currentText.length) {

            clearInterval(dialogueInterval);

            isTypingDialogue = false;

            nextDialogueButton.textContent =
                index === tinDialogue.length - 1
                    ? "FINISH ▶"
                    : "NEXT ▶";

        }

    }, 35);
}


/* =================================
   TIN'S 3-QUESTION PUZZLE
================================= */

const tinPuzzleQuestions = [
    {
        question: "What does Baba Nam Kevalam mean?",
        answers: [
            "Love is all there is",
            "Knowledge is power",
            "Time is precious"
        ],
        correct: 0
    },
    {
        question: "Who is waiting in Smile World?",
        answers: [
            "Andrew",
            "Tin",
            "Alex"
        ],
        correct: 1
    },
    {
        question: "What should an adventurer always have?",
        answers: [
            "Courage and kindness",
            "A golden crown",
            "A powerful sword"
        ],
        correct: 0
    }
];

let currentTinQuestion = 0;
let tinPuzzleCompleted =
    localStorage.getItem("tinPuzzleCompleted") === "true";
let tinPuzzleActive = false;

const tinPuzzlePanel =
    document.getElementById("tinPuzzlePanel");

const tinPuzzleQuestion =
    document.getElementById("tinPuzzleQuestion");

const tinPuzzleAnswers =
    document.getElementById("tinPuzzleAnswers");

const tinPuzzleFeedback =
    document.getElementById("tinPuzzleFeedback");

const tinPuzzleProgress =
    document.getElementById("tinPuzzleProgress");


/* START PUZZLE */

function startTinPuzzle() {

    if (getQuestStatus("smile_01") === "completed") {

    tinPuzzleCompleted = true;

    tinPuzzleQuestion.textContent = "CONGRATULATIONS!";
    tinPuzzleAnswers.innerHTML = "";

    tinPuzzleFeedback.textContent =
        "PUZZLE ALREADY COMPLETED!";

    tinPuzzleProgress.textContent =
        "QUEST COMPLETED!";

    tinPuzzlePanel.hidden = false;

    return;
}

// RESET OLD PUZZLE FLAG IF QUEST IS STILL ACTIVE
tinPuzzleCompleted = false;
localStorage.removeItem("tinPuzzleCompleted");

    currentTinQuestion = 0;
    tinPuzzleActive = true;

    tinPuzzlePanel.hidden = false;

    showTinPuzzleQuestion();
}


// CLOSE TIN'S PUZZLE
document.getElementById("closeTinPuzzleButton").addEventListener("click", () => {

    tinPuzzlePanel.hidden = true;
    tinPuzzleActive = false;

});



/* DISPLAY QUESTION */

function showTinPuzzleQuestion() {

    const question =
        tinPuzzleQuestions[currentTinQuestion];

    tinPuzzleQuestion.textContent =
        question.question;

    tinPuzzleProgress.textContent =
        `QUESTION ${currentTinQuestion + 1} / 3`;

    tinPuzzleFeedback.textContent = "";

    tinPuzzleAnswers.innerHTML = "";

    question.answers.forEach((answer, index) => {

        const button = document.createElement("button");

        button.textContent = answer;

        button.addEventListener("click", () => {

            checkTinPuzzleAnswer(index);

        });

        tinPuzzleAnswers.appendChild(button);

    });
}


/* CHECK ANSWER */

function checkTinPuzzleAnswer(selectedAnswer) {

    if (!tinPuzzleActive) return;

    const question =
        tinPuzzleQuestions[currentTinQuestion];

    if (selectedAnswer !== question.correct) {

        tinPuzzleFeedback.textContent =
            "NOT QUITE! TRY AGAIN.";

        return;
    }

    currentTinQuestion++;

    if (currentTinQuestion < tinPuzzleQuestions.length) {

        showTinPuzzleQuestion();

    } else {

        finishTinPuzzle();

    }
}


/* FINISH PUZZLE */

function finishTinPuzzle() {

    tinPuzzleActive = false;

    const reward = completeQuest("smile_01");

    tinPuzzleQuestion.textContent = "CONGRATULATIONS!";
    tinPuzzleAnswers.innerHTML = "";
    tinPuzzleProgress.textContent = "QUEST COMPLETED!";

    if (reward !== false) {

        tinPuzzleCompleted = true;

localStorage.setItem("tinPuzzleCompleted", "true");

        addXP(reward);

        tinPuzzleFeedback.textContent =
            `YOU COMPLETED TIN'S PUZZLE! +${reward} XP`;

        document.dispatchEvent(
            new Event("questUpdated")
        );

    } else {

        tinPuzzleFeedback.textContent =
            "PUZZLE COMPLETED, BUT THE QUEST IS NOT ACTIVE.";

    }

}


/* =================================
   HERO WALKING CONTROLS
================================= */

const heroKeys = new Set();

const heroMoveSpeed = 220; // pixels per second

let movementFrame = null;
let lastMoveTime = 0;


function updateHeroMovement(timestamp) {

    if (adventureIntroScreen.hidden || startAdventureButton.hidden) {

        heroKeys.clear();
        movementFrame = null;
        lastMoveTime = 0;

        return;
    }

    const deltaTime = lastMoveTime
        ? Math.min((timestamp - lastMoveTime) / 1000, 0.05)
        : 0;

    lastMoveTime = timestamp;

    let dx = 0;
    let dy = 0;

    // MOVEMENT INPUT
    if (heroKeys.has("w") || heroKeys.has("arrowup")) dy -= 1;
    if (heroKeys.has("s") || heroKeys.has("arrowdown")) dy += 1;
    if (heroKeys.has("a") || heroKeys.has("arrowleft")) dx -= 1;
    if (heroKeys.has("d") || heroKeys.has("arrowright")) dx += 1;

    // RETURN TO IDLE
    if (dx === 0 && dy === 0) {

        introHero.classList.remove(
            "walking",
            "walk-down",
            "walk-up",
            "walk-left",
            "walk-right"
        );

        movementFrame = null;
        lastMoveTime = 0;

        return;
    }

    // NORMALIZE DIAGONAL MOVEMENT
    const length = Math.hypot(dx, dy);

    dx /= length;
    dy /= length;

    // UPDATE POSITION WITHOUT COLLISION
    const maxX = adventureIntroScreen.clientWidth - introHero.offsetWidth;
    const maxY = adventureIntroScreen.clientHeight - introHero.offsetHeight;

    heroX += dx * heroMoveSpeed * deltaTime;
    heroY += dy * heroMoveSpeed * deltaTime;

    // KEEP CHARACTER INSIDE SCREEN
    heroX = Math.max(0, Math.min(heroX, maxX));
    heroY = Math.max(0, Math.min(heroY, maxY));

    introHero.style.left = heroX + "px";
    introHero.style.top = heroY + "px";

    // SET WALKING DIRECTION
    introHero.classList.remove(
        "walk-down",
        "walk-up",
        "walk-left",
        "walk-right"
    );

    if (Math.abs(dx) > Math.abs(dy)) {

        introHero.classList.add(
            dx < 0 ? "walk-left" : "walk-right"
        );

    } else {

        introHero.classList.add(
            dy < 0 ? "walk-up" : "walk-down"
        );

    }

    introHero.classList.add("walking");

    movementFrame = requestAnimationFrame(updateHeroMovement);

}


// KEYDOWN EVENT
document.addEventListener("keydown", function(event) {

    // PREVENT ERRORS WHEN KEY IS UNDEFINED
    if (!event.key) return;

    const key = event.key.toLowerCase();

    // ENTER SECRET FOREST
    if (
        key === "e" &&
        !kingdomScreen.hidden &&
        secretPathNearby
    ) {
        secretPathHint.style.display = "none";

        // MOVE GAME WORLD INTO SECRET FOREST
        document.getElementById("secretForestWorld").appendChild(gameWorld);

        kingdomScreen.hidden = true;
        document.getElementById("secretForestScreen").hidden = false;

        gameKeys.clear();
    }

    // INTERACT WITH NPCs USING E
if (key === "e") {


// ENTER ANCIENT RUINS
if (
    ancientRuinsEntranceNearby &&
    !kingdomScreen.hidden
) {
    ancientRuinsEntranceHint.style.display = "none";

    document.getElementById("enterAncientRuinsButton").click();

    gameKeys.clear();
    return;
}


    // ENTER SMILE WORLD
if (
    smileWorldEntranceNearby &&
    !kingdomScreen.hidden
) {
    smileWorldEntranceHint.style.display = "none";

    document.getElementById("enterSmileWorldButton").click();

    gameKeys.clear();
    return;
}

    // TALK TO TIN - SMILE WORLD
if (
    tinSmileNearby &&
    !document.getElementById("smileWorldScreen").hidden
) {
    talkToTinHint.hidden = true;

    startTinDialogue();

    gameKeys.clear();
    return;
}

    // MYSTERIOUS TRAVELER - IRON SWORD
if (
    ironSwordTravelerNearby &&
!ironSwordClaimed &&
!document.getElementById("mysteriousForestRuinsScreen").hidden
) {
    ironSwordTravelerHint.style.display = "none";

    currentDialogueMode = "ironSwordTraveler";
    currentDialogueIndex = 0;

    document.getElementById("dialogueName").textContent =
        "Mysterious Traveler";

    heroDialogueText.textContent =
        "You made it through the forest. Take this Iron Sword. " +
        "You will need it for the dangers ahead.";

    nextDialogueButton.textContent = "ACCEPT SWORD ▶";
    nextDialogueButton.style.display = "block";

    heroDialogue.style.display = "block";
    document
    .querySelector("#ironSwordTraveler .iron-sword-traveler-sprite")
    .classList.add("talking");

    gameKeys.clear();
    return;
}

// LOST TRAVELER
if (
    lostTravelerNearby &&
    !document.getElementById("secretForestScreen").hidden
) {
    lostTravelerHint.style.display = "none";

    currentDialogueMode = "lostTraveler";
    currentDialogueIndex = 0;

    document.getElementById("dialogueName").textContent =
        "Lost Traveler";

    heroDialogueText.textContent =
        "Wait! Please, traveler! I've been lost in this forest for days. Can you help me find the way out?";

    nextDialogueButton.textContent = "CONTINUE ▶";
    nextDialogueButton.style.display = "block";

    heroDialogue.style.display = "block";

    gameKeys.clear();
    return;
}

    

    
// ENTER ZOMBIE LAND THROUGH HIDDEN PATH
if (
    zombiePathNearby &&
    !document.getElementById("secretForestScreen").hidden
) {
    if (zombiePathHint) zombiePathHint.style.display = "none";
    document.getElementById("enterZombieLandButton").click();
    gameKeys.clear();
    return;
}

// KINGDOM GUARD
if (
    kingdomGuardNearby &&
    !kingdomGuardDialogueOpen
) {
    kingdomGuardDialogueOpen = true;

    kingdomGuardHint.style.display = "none";

    // START GUARD TALKING ANIMATION
    startGuardTalkAnimation();

    // SET DIALOGUE MODE
    currentDialogueMode = "kingdomGuard";

    // SET DIALOGUE NAME
    document.getElementById("dialogueName").textContent =
        "Kingdom Guard";

    // SHOW DIALOGUE BOX
    heroDialogue.style.display = "block";

    // DISPLAY FIRST DIALOGUE AND PLAYER CHOICES
    showGuardDialogueNode("start");
}

// KING ALEX
if (
    !document.getElementById("castleInteriorScreen").hidden &&
    kingAlexNearby &&
    !kingAlexDialogueOpen
) {
    kingAlexDialogueOpen = true;
    kingAlexHint.style.display = "none";
    startKingDialogue("alexCastleNPC");
}


    // BABA MASTER
    if (
        !document.getElementById("babaNamKevalamScreen").hidden &&
        babaMasterNearby &&
        !babaMasterDialogueOpen
    ) {
        babaMasterDialogueOpen = true;
        babaMasterDialogue.style.display = "block";
        babaMasterDialogueText.textContent = babaMasterLines[0];
    }

    return;
}

    const movementKeys = [
        "w", "a", "s", "d",
        "arrowup", "arrowdown",
        "arrowleft", "arrowright"
    ];

    if (!movementKeys.includes(key)) return;

    // INTRO CHARACTER IS DISPLAY-ONLY
return;

    event.preventDefault();

    heroKeys.add(key);

    if (movementFrame === null) {

        lastMoveTime = 0;

        movementFrame = requestAnimationFrame(updateHeroMovement);

    }

});


// KEYUP EVENT
document.addEventListener("keyup", function(event) {

    if (!event.key) return;

    heroKeys.delete(event.key.toLowerCase());

});

document.getElementById("talkToAlexButton").addEventListener("click", () => {
    document.getElementById("talkToAlexButton").hidden = true;
    startKingDialogue();
});



// TALK TO TIN - SMILE WORLD
const talkToTinHint = document.getElementById("talkToTinHint");
const tinSmileNPC = document.getElementById("tinSmileNPC");


// TALK TO ALEX INSIDE THE CASTLE

document.getElementById("alexCastleNPC").addEventListener("click", () => {

    document.querySelector(".alex-interact-hint").hidden = true;

    startKingDialogue("alexCastleNPC");

});

/* =================================
   TYPEWRITER DIALOGUE SYSTEM
================================= */

function showDialogueLine(index) {

    clearInterval(dialogueInterval);

    currentDialogueIndex = index;
    currentCharacterIndex = 0;
    isTypingDialogue = true;

    const currentText = heroDialogueLines[index];

    heroDialogueText.textContent = "";

    nextDialogueButton.textContent = "SKIP ▶";
    nextDialogueButton.style.display = "block";

    dialogueInterval = setInterval(() => {

        heroDialogueText.textContent +=
            currentText[currentCharacterIndex];

        currentCharacterIndex++;

        if (currentCharacterIndex >= currentText.length) {

            clearInterval(dialogueInterval);

            isTypingDialogue = false;

            nextDialogueButton.textContent =
                index === heroDialogueLines.length - 1
                    ? "CONTINUE ▶"
                    : "NEXT ▶";

        }

    }, 35);

}

// ANDREW INTRODUCTION TYPEWRITER
function showAndrewIntroDialogueLine(index) {

    document.getElementById("dialogueName").textContent =
    "Andrew - The Boss";
    clearInterval(dialogueInterval);

    currentDialogueIndex = index;
    currentCharacterIndex = 0;
    isTypingDialogue = true;

    const currentText = andrewIntroDialogueLines[index];

    heroDialogueText.textContent = "";
    nextDialogueButton.textContent = "SKIP ▶";

    dialogueInterval = setInterval(() => {
        heroDialogueText.textContent +=
            currentText[currentCharacterIndex];

        currentCharacterIndex++;

        if (currentCharacterIndex >= currentText.length) {
            clearInterval(dialogueInterval);
            isTypingDialogue = false;

            nextDialogueButton.textContent =
                index === andrewIntroDialogueLines.length - 1
                    ? "START BATTLE ▶"
                    : "NEXT ▶";
        }
    }, 35);
}

/* =================================
   ANDREW DEFEAT TYPEWRITER
================================= */

function showAndrewDefeatDialogueLine(index) {

    clearInterval(dialogueInterval);

    currentDialogueIndex = index;
    currentCharacterIndex = 0;
    isTypingDialogue = true;

    const currentText = andrewDefeatDialogueLines[index];

    heroDialogueText.textContent = "";

    nextDialogueButton.textContent = "SKIP ▶";
    nextDialogueButton.style.display = "block";

    dialogueInterval = setInterval(() => {

        heroDialogueText.textContent +=
            currentText[currentCharacterIndex];

        currentCharacterIndex++;

        if (currentCharacterIndex >= currentText.length) {

            clearInterval(dialogueInterval);

            isTypingDialogue = false;

            nextDialogueButton.textContent =
                index === andrewDefeatDialogueLines.length - 1
                    ? "CONTINUE ▶"
                    : "NEXT ▶";

        }

    }, 35);
}

// NEXT / SKIP DIALOGUE
function nextHeroDialogue() {

    // MYSTERIOUS TRAVELER - ACCEPT IRON SWORD
if (currentDialogueMode === "ironSwordTraveler") {

    const travelerSprite = document.querySelector(
        "#ironSwordTraveler .iron-sword-traveler-sprite"
    );

    travelerSprite.classList.remove("talking");

    heroDialogue.style.display = "none";

    travelerSprite.addEventListener("animationend", function handleSwordAnimation(event) {

        if (event.animationName !== "travelerGiveSwordFrames") {
            return;
        }

        if (!ironSwordClaimed) {
    addInventoryItem("Iron Sword");
    updateInventory();
    ironSwordClaimed = true;

    // COMPLETE FIRST ADVENTURE QUEST
    const reward = completeQuest("forest_01");

    if (reward !== false) {
        addXP(reward);

        document.dispatchEvent(
            new Event("questUpdated")
        );

        const completionPopup = document.getElementById(
    "firstAdventureCompletePopup"
);

completionPopup.hidden = false;
    }
}

        travelerSprite.classList.remove("giving-sword");

        heroDialogueText.textContent =
            "The Mysterious Traveler gave you an Iron Sword.";

        nextDialogueButton.style.display = "none";
        currentDialogueMode = "hero";

        // RETURN TO THE MAIN STORY SCREEN
const ruinsScreen =
    document.getElementById("mysteriousForestRuinsScreen");

const storyContainer =
    document.querySelector("#storyScreen .story-container");

const storyText =
    document.getElementById("storyText");

// Move the player world back to the story screen
storyContainer.insertBefore(gameWorld, storyText);

// Hide ruins and show story screen
ruinsScreen.hidden = true;
storyScreen.hidden = false;

// RESTORE ORIGINAL CHARACTER POSITIONS
characterOneX = startingCharacterOneX;
characterOneY = startingCharacterOneY;

characterTwoX = startingCharacterTwoX;
characterTwoY = startingCharacterTwoY;

// UPDATE CHARACTER SCREEN POSITIONS
characterOne.style.left = characterOneX + "px";
characterOne.style.top = characterOneY + "px";

characterTwo.style.left = characterTwoX + "px";
characterTwo.style.top = characterTwoY + "px";

// Restore the opening narration
storyText.textContent =
    "You wake up in a mysterious land. " +
    "The sky is dark, the wind is cold, " +
    "and an unfamiliar forest surrounds you. " +
    "Somewhere beyond the trees lies a forgotten kingdom.";

// Show the three original choices
showInitialChoices();

    }, { once: true });

    travelerSprite.classList.add("giving-sword");

    return;
}

        // LOST TRAVELER DIALOGUE
    if (currentDialogueMode === "lostTraveler") {

        const lostTravelerLines = [
            "Wait! Please, traveler! I've been lost in this forest for days. Can you help me find the way out?",
            "I know a hidden passage beyond these trees. It leads toward Zombie Land.",
            "Be careful, traveler. A powerful guardian named Andrew watches over that place."
        ];

        if (currentDialogueIndex < lostTravelerLines.length - 1) {

            currentDialogueIndex++;

            heroDialogueText.textContent =
                lostTravelerLines[currentDialogueIndex];

            nextDialogueButton.textContent =
                currentDialogueIndex === lostTravelerLines.length - 1
                    ? "FINISH ▶"
                    : "CONTINUE ▶";

        } else {

    heroDialogue.style.display = "none";
    currentDialogueMode = "hero";

    

    // UNLOCK THE HIDDEN PATH TO ZOMBIE LAND
    zombiePathUnlocked = true;
    zombiePathEntrance.classList.add("unlocked");

}

        return;
    }

    // KINGDOM GUARD DIALOGUE
if (currentDialogueMode === "kingdomGuard") {

    heroDialogue.style.display = "none";

    kingdomGuardDialogueOpen = false;
    currentDialogueMode = "hero";

    // RETURN GUARD TO IDLE ANIMATION
    startGuardIdleAnimation();

    return;
}

    // ANDREW INTRODUCTION DIALOGUE
if (currentDialogueMode === "andrewIntro") {
    if (currentDialogueIndex < andrewIntroDialogueLines.length - 1) {
        showAndrewIntroDialogueLine(currentDialogueIndex + 1);
    } else {
        clearInterval(dialogueInterval);
        heroDialogue.style.display = "none";
        heroDialogue.classList.remove("zombie-dialogue");

        document.dispatchEvent(
            new Event("andrewIntroDialogueFinished")
        );
    }
    return;
}

        // ANDREW DEFEAT DIALOGUE
    if (currentDialogueMode === "andrew") {
        

        if (isTypingDialogue) {

            clearInterval(dialogueInterval);

            heroDialogueText.textContent =
                andrewDefeatDialogueLines[currentDialogueIndex];

            isTypingDialogue = false;

            nextDialogueButton.textContent =
                currentDialogueIndex === andrewDefeatDialogueLines.length - 1
                    ? "CONTINUE ▶"
                    : "NEXT ▶";

            return;
        }

        if (currentDialogueIndex < andrewDefeatDialogueLines.length - 1) {

            showAndrewDefeatDialogueLine(currentDialogueIndex + 1);

        } else {

            clearInterval(dialogueInterval);

            heroDialogue.classList.remove("zombie-dialogue");

            heroDialogue.style.display = "none";
            heroDialogue.classList.remove("smile-menu");

            currentDialogueMode = "hero";

            document.dispatchEvent(
                new Event("andrewDialogueFinished")
            );

        }

        return;
    }

    // =================================
// TIN DIALOGUE
// =================================

if (currentDialogueMode === "tin") {

    if (isTypingDialogue) {

        clearInterval(dialogueInterval);

        heroDialogueText.textContent =
            tinDialogue[currentDialogueIndex].text;

        isTypingDialogue = false;

        nextDialogueButton.textContent =
            currentDialogueIndex === tinDialogue.length - 1
                ? "FINISH ▶"
                : "NEXT ▶";

        return;
    }

    if (currentDialogueIndex < tinDialogue.length - 1) {

        showTinDialogueLine(currentDialogueIndex + 1);

    } else {
    clearInterval(dialogueInterval);

    document.getElementById("tinSmileNPC")
        .classList.remove("talking");

    heroDialogue.style.display = "none";
    heroDialogue.classList.remove("smile-menu");

    currentDialogueMode = "hero";

    startTinPuzzle();
}

    return;
}

    // ALEX DIALOGUE
    if (currentDialogueMode === "king") {

        if (isTypingDialogue) {

            clearInterval(dialogueInterval);

            heroDialogueText.textContent =
                kingDialogue[currentDialogueIndex].text;

            isTypingDialogue = false;

            nextDialogueButton.textContent =
                currentDialogueIndex === kingDialogue.length - 1
                    ? "FINISH ▶"
                    : "NEXT ▶";

            return;
        }

        if (currentDialogueIndex < kingDialogue.length - 1) {

            showKingDialogueLine(currentDialogueIndex + 1);

        } else {

            clearInterval(dialogueInterval);

            document.getElementById(currentKingNpcId).classList.remove("talking");

            heroDialogue.style.display = "none";

            if (currentKingNpcId === "alexNPC") {
    document.getElementById("talkToAlexButton").hidden = false;
}   
currentDialogueMode = "hero";

document.dispatchEvent(new Event("kingDialogueFinished"));

        }

        return;
    }

    // ADVENTURE INTRO DIALOGUE
    if (isTypingDialogue) {

        clearInterval(dialogueInterval);

        heroDialogueText.textContent =
            heroDialogueLines[currentDialogueIndex];

        isTypingDialogue = false;

        nextDialogueButton.textContent =
            currentDialogueIndex === heroDialogueLines.length - 1
                ? "CONTINUE ▶"
                : "NEXT ▶";

        return;
    }

    if (currentDialogueIndex < heroDialogueLines.length - 1) {

        showDialogueLine(currentDialogueIndex + 1);

    } else {

        heroDialogue.style.display = "none";

        startAdventureButton.hidden = false;

    }
}



// =================================
// CINEMATIC TYPEWRITER EFFECT
// =================================

function typeStoryText(message, speed = 35) {

    const storyText = document.getElementById("storyText");

    storyText.textContent = "";

    let index = 0;

    return new Promise(resolve => {

        function typeNextCharacter() {

            if (index < message.length) {

                storyText.textContent += message.charAt(index);

                index++;

                setTimeout(typeNextCharacter, speed);

            } else {

                resolve();

            }

        }

        typeNextCharacter();

    });

}


/* =================================
   START ADVENTURE
================================= */

function beginAdventure() {

    adventureIntroScreen.hidden = true;
    storyScreen.hidden = false;

    // SET THE SELECTED CHARACTER
activeCharacter = selectedCharacter === "Baste" ? 2 : 1;

setActiveCharacter(selectedCharacter);

// SHOW ONLY THE SELECTED CHARACTER
characterOne.style.display = activeCharacter === 1 ? "block" : "none";
characterTwo.style.display = activeCharacter === 2 ? "block" : "none";

// SET ACTIVE CHARACTER STYLE
characterOne.classList.toggle("active-character", activeCharacter === 1);
characterTwo.classList.toggle("active-character", activeCharacter === 2);

    // INITIALIZE TWO CHARACTERS
characterOneX = characterOne.offsetLeft;
characterOneY = characterOne.offsetTop;

characterTwoX = characterTwo.offsetLeft;
characterTwoY = characterTwo.offsetTop;

// SAVE ORIGINAL STARTING POSITIONS
startingCharacterOneX = characterOneX;
startingCharacterOneY = characterOneY;

startingCharacterTwoX = characterTwoX;
startingCharacterTwoY = characterTwoY;

    // STOP AMBIENT SOUND
    ambientSound.pause();
    ambientSound.currentTime = 0;

    document.getElementById("storyText").textContent =
        "You wake up in a mysterious land. " +
        "The sky is dark, the wind is cold, " +
        "and an unfamiliar forest surrounds you. " +
        "Somewhere beyond the trees lies a forgotten kingdom.";

    showInitialChoices();

    updateGameDisplay();

}


 // SAVE CHARACTER POSITIONS
function saveCharacterPositions() {

    const positions = {
        characterOneX,
        characterOneY,
        characterTwoX,
        characterTwoY
    };

    localStorage.setItem(
        "lostKingdomCharacterPositions",
        JSON.stringify(positions)
    );
}



// AUTOMATIC LOCATION SAVE
function saveCurrentLocation() {

    let currentLocation = "story";

    if (!kingdomScreen.hidden) {
        currentLocation = "kingdom";

    } else if (!document.getElementById("castleInteriorScreen").hidden) {
        currentLocation = "castle";

    } else if (!document.getElementById("zombieLandScreen").hidden) {
        currentLocation = "zombie";

    } else if (!document.getElementById("ancientRuinsScreen").hidden) {
        currentLocation = "ancientRuins";

    } else if (!document.getElementById("smileWorldScreen").hidden) {
        currentLocation = "smile";

    } else if (!document.getElementById("babaNamKevalamScreen").hidden) {
        currentLocation = "baba";
    }

    localStorage.setItem("lostKingdomLocation", currentLocation);

    saveCharacterPositions();

    player.saveGame();
    saveQuestProgress();
}



/* =================================
   SAVE GAME
================================= */

function saveCurrentGame() {

    const saved = player.saveGame();
    const questsSaved = saveQuestProgress();

    // SAVE CURRENT GAME LOCATION
let currentLocation = "story";

if (!kingdomScreen.hidden) {
    currentLocation = "kingdom";
} else if (!document.getElementById("castleInteriorScreen").hidden) {
    currentLocation = "castle";
} else if (!document.getElementById("zombieLandScreen").hidden) {
    currentLocation = "zombie";
} else if (!document.getElementById("ancientRuinsScreen").hidden) {
    currentLocation = "ancientRuins";
} else if (!document.getElementById("smileWorldScreen").hidden) {
    currentLocation = "smile";
} else if (!document.getElementById("babaNamKevalamScreen").hidden) {
    currentLocation = "baba";
}

localStorage.setItem("lostKingdomLocation", currentLocation);
saveCharacterPositions();

    if (saved && questsSaved) {

        document.getElementById("storyText").textContent =
            "Game and quest progress saved successfully!";

    }

}




/* =================================
   CONTINUE SAVED GAME
================================= */

function continueGame() {

    const loaded = player.loadGame();

    if (!loaded) {
        document.getElementById("noSavedGamePopup").hidden = false;
        return;
    }

    loadQuestProgress();

    mainMenu.hidden = true;

    // HIDE ALL GAME SCREENS FIRST
    document.getElementById("babaNamKevalamScreen").hidden = true;
    storyScreen.hidden = true;
    kingdomScreen.hidden = true;

    document.getElementById("castleInteriorScreen").hidden = true;
    document.getElementById("zombieLandScreen").hidden = true;
    document.getElementById("ancientRuinsScreen").hidden = true;
    document.getElementById("smileWorldScreen").hidden = true;

    // GET SAVED LOCATION
    const savedLocation =
        localStorage.getItem("lostKingdomLocation") || "story";

    // RESTORE PLAYER LOCATION
    switch (savedLocation) {

        case "kingdom":
            kingdomScreen.hidden = false;
            kingdomWorld.appendChild(gameWorld);
            playWorldMusic(kingdomMusic);
            break;

        case "castle":
            document.getElementById("castleInteriorScreen").hidden = false;
            playWorldMusic(castleMusic);
            document.getElementById("castleInteriorScreen").appendChild(gameWorld);
            break;

        case "zombie":
            document.getElementById("zombieLandScreen").hidden = false;
            playWorldMusic(zombieMusic);
            document.querySelector(".zombie-world").appendChild(gameWorld);
            break;

        case "ancientRuins":
            document.getElementById("ancientRuinsScreen").hidden = false;
            playWorldMusic(ruinsMusic);
            document.querySelector(".ancient-ruins-world").appendChild(gameWorld);
            break;

        case "smile":
            document.getElementById("smileWorldScreen").hidden = false;
            playWorldMusic(smileMusic);
            document.querySelector(".smile-world").appendChild(gameWorld);
            break;

        
case "baba":
    document.getElementById("babaNamKevalamScreen").hidden = false;

    document.querySelector(".baba-world").appendChild(gameWorld);

    // RESTORE BABA WORLD MUSIC
    babaWorldMusic.currentTime = 0;
    babaWorldMusic.play().catch(error => {
        console.log("Baba World music could not play:", error);
    });

    break;


        default:
            storyScreen.hidden = false;
            restoreStoryScene();
            break;
    }

    
gameKeys.clear();

// RESTORE SAVED CHARACTER POSITIONS
const savedPositions = JSON.parse(
    localStorage.getItem("lostKingdomCharacterPositions") || "null"
);

if (savedPositions) {

    characterOneX = Number(savedPositions.characterOneX) || 0;
    characterOneY = Number(savedPositions.characterOneY) || 0;

    characterTwoX = Number(savedPositions.characterTwoX) || 0;
    characterTwoY = Number(savedPositions.characterTwoY) || 0;

    requestAnimationFrame(() => {

        characterOne.style.left = characterOneX + "px";
        characterOne.style.top = characterOneY + "px";

        characterTwo.style.left = characterTwoX + "px";
        characterTwo.style.top = characterTwoY + "px";

        characterOne.style.bottom = "auto";
        characterTwo.style.bottom = "auto";
    });
}

updateGameDisplay();
updateQuestDisplay();


    // RESTORE THE SAVED CHARACTER
const savedCharacter = getActiveCharacter();

activeCharacter = savedCharacter === "Baste" ? 2 : 1;

// SHOW ONLY THE SAVED CHARACTER
characterOne.style.display =
    activeCharacter === 1 ? "block" : "none";

characterTwo.style.display =
    activeCharacter === 2 ? "block" : "none";

// RESTORE ACTIVE CHARACTER STYLE
characterOne.classList.toggle(
    "active-character",
    activeCharacter === 1
);

characterTwo.classList.toggle(
    "active-character",
    activeCharacter === 2
);

}




/* =================================
   CHECK SAVED GAME
================================= */

if (localStorage.getItem("lostKingdomSave")) {

    continueButton.disabled = false;

} else {

    continueButton.disabled = true;

}



/* =================================
   BUTTON EVENTS
================================= */

// NEW GAME
startButton.addEventListener("click", startGame);

// SAVE GAME
saveGameButton.addEventListener("click", saveCurrentGame);

kingdomSaveGameButton.addEventListener("click", saveCurrentGame);

updateQuestDisplay();

// CONTINUE GAME
continueButton.addEventListener("click", continueGame);

nextDialogueButton.addEventListener("click", nextHeroDialogue);

// ENTER CASTLE
document.getElementById("enterCastleButton").addEventListener("click", () => {

    const castleInteriorScreen = document.getElementById("castleInteriorScreen");

    // Hide kingdom map
    kingdomScreen.hidden = true;

    // Move game world into castle
    castleInteriorScreen.insertBefore(
        gameWorld,
        castleInteriorScreen.firstChild
    );

    // Show castle interior first
    castleInteriorScreen.hidden = false;

    // PLAY CASTLE MUSIC
playWorldMusic(castleMusic);

    // Get selected character
    const activeElement = activeCharacter === 1
        ? characterOne
        : characterTwo;

    // Position character at the bottom of the castle
    requestAnimationFrame(() => {

        const newY = Math.max(
            0,
            gameWorld.clientHeight - activeElement.offsetHeight - 25
        );

        if (activeCharacter === 1) {
            characterOneY = newY;
        } else {
            characterTwoY = newY;
        }

        activeElement.style.top = newY + "px";
        activeElement.style.bottom = "auto";
    });

    // Stop movement keys
    gameKeys.clear();

    // Save castle location
    saveCurrentLocation();

});

// ENTER ZOMBIE LAND
document.getElementById("enterZombieLandButton").addEventListener("click", () => {

    const royalSeal = player.inventory.find(
        item => item.name === "Royal King's Seal"
    );

    if (!royalSeal) {
        alert("LOCKED! You need the Royal King's Seal to enter Zombie Land.");
        return;
    }

    // HIDE KINGDOM AND SHOW ZOMBIE LAND
    kingdomScreen.hidden = true;
    document.getElementById("secretForestScreen").hidden = true;

    const zombieLandScreen = document.getElementById("zombieLandScreen");
    zombieLandScreen.hidden = false;

    // PLAY ZOMBIE LAND MUSIC
playWorldMusic(zombieMusic);

    // MOVE PLAYER INTO ZOMBIE LAND
const zombieWorld = document.querySelector(".zombie-world");
zombieWorld.appendChild(gameWorld);

// GET SELECTED CHARACTER
const activeElement = activeCharacter === 1
    ? characterOne
    : characterTwo;

// SET SPAWN POSITION - LOWER LEFT
const spawnX = Math.round(gameWorld.clientWidth * 0.08);
const spawnY = Math.max(
    0,
    gameWorld.clientHeight - activeElement.offsetHeight - 40
);

// UPDATE CHARACTER POSITION
if (activeCharacter === 1) {
    characterOneX = spawnX;
    characterOneY = spawnY;
} else {
    characterTwoX = spawnX;
    characterTwoY = spawnY;
}

activeElement.style.left = spawnX + "px";
activeElement.style.top = spawnY + "px";
activeElement.style.bottom = "auto";

saveCurrentLocation();

    gameKeys.clear();

    // SHOW ANDREW INTRODUCTION
    if (!hasAndrewIntroductionPlayed) {

        currentDialogueMode = "andrewIntro";
        currentDialogueIndex = 0;

        heroDialogue.classList.add("zombie-dialogue");
        heroDialogue.style.display = "block";

        showAndrewIntroDialogueLine(0);

    } else {
        startAndrewChasingLoop();
    }

});


// ENTER ANCIENT RUINS
document.getElementById("enterAncientRuinsButton").addEventListener("click", () => {

    // SHOW ONLY THE SELECTED CHARACTER
characterOne.style.display =
    activeCharacter === 1 ? "block" : "none";

characterTwo.style.display =
    activeCharacter === 2 ? "block" : "none";

// PLACE SELECTED CHARACTER IN THE FOREST
const forestPlayer =
    activeCharacter === 1 ? characterOne : characterTwo;

forestPlayer.style.left = "50%";
forestPlayer.style.top = "70%";
forestPlayer.style.transform = "translateX(-50%)";

    document.getElementById("secretForestWorld").appendChild(gameWorld);

    kingdomScreen.hidden = true;

    const ancientRuinsScreen = document.getElementById("ancientRuinsScreen");
    ancientRuinsScreen.hidden = false;

    // PLAY ANCIENT RUINS MUSIC
playWorldMusic(ruinsMusic);

    const ancientRuinsWorld = document.querySelector(".ancient-ruins-world");
    ancientRuinsWorld.appendChild(gameWorld);
    saveCurrentLocation();

    gameKeys.clear();

});

// EXIT ANCIENT RUINS
document.getElementById("exitAncientRuinsButton").addEventListener("click", () => {

    const ancientRuinsScreen = document.getElementById("ancientRuinsScreen");

    ancientRuinsScreen.hidden = true;
    kingdomScreen.hidden = false;

    // RETURN TO KINGDOM MUSIC
playWorldMusic(kingdomMusic);

    kingdomWorld.appendChild(gameWorld);

    saveCurrentLocation();

    gameKeys.clear();

});



// ENTER SMILE WORLD
document.getElementById("enterSmileWorldButton").addEventListener("click", () => {

    const clueStatus = getQuestStatus("clue_01");

    if (clueStatus !== "completed") {
        document.getElementById("ancientClueLockedPopup").hidden = false;
        return;
    }

    kingdomScreen.hidden = true;

    const smileWorldScreen =
        document.getElementById("smileWorldScreen");

    smileWorldScreen.hidden = false;

    // PLAY SMILE WORLD MUSIC
playWorldMusic(smileMusic);

    const smileWorld = document.querySelector(".smile-world");
    smileWorld.appendChild(gameWorld);
    saveCurrentLocation();

    gameKeys.clear();

});

// CLICK SMILE WORLD ENTRANCE
document.getElementById("smileWorldEntrance").addEventListener("click", () => {
    document.getElementById("enterSmileWorldButton").click();
});

// BABA NAM KEVALAM WORLD MUSIC
const babaWorldMusic = new Audio("audio/baba-world-music.mp3");

babaWorldMusic.loop = true;
babaWorldMusic.volume = 0.5;

// FINAL ENDING MUSIC
const endingMusic = new Audio("audio/ending-music.mp3");

endingMusic.loop = false;
endingMusic.volume = 0.7;

// ENTER BABA NAM KEVALAM WORLD
document.getElementById("enterBabaWorldButton").addEventListener("click", () => {

    const puzzleStatus = getQuestStatus("smile_01");

    if (puzzleStatus !== "completed") {
        alert("LOCKED! Complete Tin's Puzzle first.");
        return;
    }
    // HIDE THE SHARED DIALOGUE PANEL
const heroDialogue = document.getElementById("heroDialogue");

if (heroDialogue) {
    heroDialogue.style.display = "none";
}

    // HIDE SMILE WORLD
    document.getElementById("smileWorldScreen").hidden = true;

    // SHOW BABA NAM KEVALAM WORLD
    const babaScreen = document.getElementById("babaNamKevalamScreen");
    babaScreen.hidden = false;

    // PLAY BABA WORLD MUSIC
playWorldMusic(babaWorldMusic);

    // MOVE PLAYER INTO THE NEW WORLD
    const babaWorld = document.querySelector(".baba-world");
    babaWorld.appendChild(gameWorld);
    
    saveCurrentLocation();

    // CLEAR MOVEMENT KEYS
    gameKeys.clear();

});

// EXIT BABA NAM KEVALAM WORLD
document.getElementById("exitBabaWorldButton").addEventListener("click", () => {

    // STOP BABA WORLD MUSIC
    babaWorldMusic.pause();
    babaWorldMusic.currentTime = 0;

    // HIDE BABA WORLD
    document.getElementById("babaNamKevalamScreen").hidden = true;

    // SHOW SMILE WORLD
    document.getElementById("smileWorldScreen").hidden = false;

    // PLAY SMILE WORLD MUSIC
playWorldMusic(smileMusic);

    // MOVE PLAYER BACK TO SMILE WORLD
    document.querySelector(".smile-world").appendChild(gameWorld);

    // CLEAR MOVEMENT KEYS
    gameKeys.clear();

});


// EXIT ZOMBIE LAND

document.getElementById("exitZombieLandButton").addEventListener("click", () => {

    document.getElementById("zombieLandScreen").hidden = true;
    kingdomScreen.hidden = false;

    // RETURN TO KINGDOM MUSIC
playWorldMusic(kingdomMusic);

    // RETURN PLAYER WORLD TO KINGDOM
    kingdomWorld.appendChild(gameWorld);

    saveCurrentLocation();

    gameKeys.clear();

    // STOP ANDREW CHASING LOOP
    if (andrewChasingFrame !== null) {
        cancelAnimationFrame(andrewChasingFrame);
        andrewChasingFrame = null;
    }

    andrewIsChasing = false;
    andrewZombieBoss.classList.remove("chasing");

});




// EXIT CASTLE
document.getElementById("exitCastleButton").addEventListener("click", () => {

    const castleInteriorScreen = document.getElementById("castleInteriorScreen");

    // Hide castle interior
    castleInteriorScreen.hidden = true;

    // Move the SAME game world back to the kingdom
    kingdomWorld.appendChild(gameWorld);

    // Show outside kingdom map
    kingdomScreen.hidden = false;

    // RETURN TO KINGDOM MUSIC
playWorldMusic(kingdomMusic);

    // Stop any movement keys
    gameKeys.clear();

    // Get the selected character
    const activeElement = activeCharacter === 1
        ? characterOne
        : characterTwo;

    // Position character in front of the castle entrance
    requestAnimationFrame(() => {

        const newX = (gameWorld.clientWidth * 0.60)
            - (activeElement.offsetWidth / 2);

        const newY = Math.max(
    0,
    (gameWorld.clientHeight * 0.66) - activeElement.offsetHeight
);

        if (activeCharacter === 1) {
            characterOneX = newX;
            characterOneY = newY;
        } else {
            characterTwoX = newX;
            characterTwoY = newY;
        }

        activeElement.style.left = newX + "px";
        activeElement.style.top = newY + "px";
        activeElement.style.bottom = "auto";

        saveCurrentLocation();
    });

});



// INSPECT ROYAL THRONE
document.getElementById("inspectThroneButton").addEventListener("click", () => {
    document.getElementById("throneCluePopup").hidden = false;
});

// CLOSE THRONE CLUE
document.getElementById("closeThroneClueButton").addEventListener("click", () => {
    document.getElementById("throneCluePopup").hidden = true;
});

document.getElementById("claimRoyalSealButton").addEventListener("click", () => {
    const claimButton = document.getElementById("claimRoyalSealButton");

    if (claimButton.disabled) return;

    addInventoryItem("Royal King's Seal");
    addXP(50);

    claimButton.textContent = "ROYAL SEAL CLAIMED";
    claimButton.disabled = true;

    document.getElementById("throneCluePopup").hidden = true;

    saveCurrentGame();
});

// FIND ANCIENT CLUE
document.getElementById("findAncientClueButton").addEventListener("click", () => {
    document.getElementById("ancientCluePopup").hidden = false;
});

// CLAIM ANCIENT CLUE
document.getElementById("claimAncientClueButton").addEventListener("click", () => {

    const reward = completeQuest("clue_01");

    if (reward !== false) {
        addXP(reward);
        document.dispatchEvent(new Event("questUpdated"));

        document.getElementById("ancientCluePopup").hidden = true;

        alert(`ANCIENT CLUE CLAIMED! You received ${reward} XP!`);

    } else {
        alert("You have already claimed the Ancient Clue!");
    }

});

// FIND ANCIENT CLUE
document.getElementById("findAncientClueButton").addEventListener("click", () => {

    const popup = document.getElementById("ancientCluePopup");
    const claimButton = document.getElementById("claimAncientClueButton");

    const status = getQuestStatus("clue_01");

    popup.hidden = false;

    if (status === "completed") {
        claimButton.textContent = "CLUE ALREADY CLAIMED";
        claimButton.disabled = true;
    } else {
        claimButton.textContent = "CLAIM ANCIENT CLUE";
        claimButton.disabled = false;
    }

});

// CLOSE ANCIENT CLUE POPUP
document.getElementById("closeAncientClueButton").addEventListener("click", () => {
    document.getElementById("ancientCluePopup").hidden = true;
});

// CLOSE FIRST ADVENTURE COMPLETED POPUP
document.getElementById("closeFirstAdventurePopup").addEventListener("click", () => {
    document.getElementById("firstAdventureCompletePopup").hidden = true;
});

// CLOSE ANCIENT CLUE LOCKED POPUP
document.getElementById("closeAncientClueLockedPopup").addEventListener("click", () => {
    document.getElementById("ancientClueLockedPopup").hidden = true;
});

// CLOSE NO SAVED GAME POPUP
document.getElementById("closeNoSavedGamePopup").addEventListener("click", () => {
    document.getElementById("noSavedGamePopup").hidden = true;
});


/* =================================
   OPEN PLAYER PROFILE
================================= */

profileButton.addEventListener("click", function () {

    playSound(menuOpenSound);

    mainMenu.hidden = true;
    profileScreen.hidden = false;

    updatePlayerProfile();

});

// BACK FROM PLAYER PROFILE
backToMenuButton.addEventListener("click", function () {

    playSound(menuCloseSound);

    profileScreen.hidden = true;
    profileScreen.classList.remove("zombie-menu");

    if (inGameProfileReturnScreen) {

        inGameProfileReturnScreen.hidden = false;

        // Restore the correct menu theme
        const isZombieLand =
            inGameProfileReturnScreen.id === "zombieLandScreen";

        gameMenuPanel.classList.toggle("zombie-menu", isZombieLand);

        inGameProfileReturnScreen = null;
        returnToGameAfterProfile = false;

    } else {
        mainMenu.hidden = false;
    }

});



/* =================================
   LOGOUT
================================= */

logoutButton.addEventListener("click", function () {
    localStorage.removeItem("loggedInPlayer");

    loginScreen.hidden = false;
    mainMenu.hidden = true;

    loginForm.reset();

    loginMessage.textContent = "";

    playerWelcome.textContent = "Welcome, Adventurer!";

});



/* =================================
   OPEN SETTINGS
================================= */

settingsButton.addEventListener("click", function () {

    playSound(menuOpenSound);

    gameMenuPanel.hidden = true;

    mainMenu.hidden = true;
    settingsScreen.hidden = false;

});



/* =================================
   BACK TO MAIN MENU FROM SETTINGS
================================= */

backFromSettings.addEventListener("click", function () {

    playSound(menuCloseSound);

    settingsScreen.hidden = true;
    mainMenu.hidden = false;

});



/* =================================
   BUTTON CLICK SOUND
================================= */

document.querySelectorAll("button").forEach(button => {

    button.addEventListener("click", function () {

        playSound(buttonClickSound);

    });

});

// RETURN FROM SECRET FOREST TO KINGDOM
document.getElementById("returnToKingdomButton").addEventListener("click", () => {
    document.getElementById("secretForestScreen").hidden = true;
    kingdomWorld.appendChild(gameWorld);
    kingdomScreen.hidden = false;

    gameKeys.clear();
});

// =================================
// IN-GAME MENU CONTROLS
// =================================

const gameMenuButton = document.getElementById("gameMenuButton");
const kingdomMenuButton = document.getElementById("kingdomMenuButton");
const gameMenuPanel = document.getElementById("gameMenuPanel");
const closeGameMenuButton = document.getElementById("closeGameMenuButton");

const menuInventoryButton = document.getElementById("menuInventoryButton");
const menuQuestsButton = document.getElementById("menuQuestsButton");
const menuProfileButton = document.getElementById("menuProfileButton");

// OPEN MENU - STORY SCREEN
gameMenuButton.addEventListener("click", () => {
    gameMenuPanel.classList.remove("zombie-menu");
    gameMenuPanel.hidden = !gameMenuPanel.hidden;
});

// OPEN MENU - KINGDOM
kingdomMenuButton.addEventListener("click", () => {
    gameMenuPanel.classList.remove("zombie-menu");
    gameMenuPanel.hidden = !gameMenuPanel.hidden;
});

// OPEN MENU - ANCIENT RUINS
const ancientRuinsMenuButton = document.getElementById("ancientRuinsMenuButton");

ancientRuinsMenuButton.addEventListener("click", () => {

    gameMenuPanel.classList.remove("zombie-menu", "smile-menu");

    gameMenuPanel.hidden = !gameMenuPanel.hidden;

});

// OPEN MENU - CASTLE INTERIOR
const castleMenuButton = document.getElementById("castleMenuButton");

castleMenuButton.addEventListener("click", () => {

    gameMenuPanel.classList.remove("zombie-menu", "smile-menu");

    gameMenuPanel.hidden = !gameMenuPanel.hidden;

});

// OPEN MENU - ZOMBIE LAND
const zombieMenuButton = document.getElementById("zombieMenuButton");

// OPEN MENU - SMILE WORLD
const smileWorldMenuButton = document.getElementById("smileWorldMenuButton");

smileWorldMenuButton.addEventListener("click", () => {

    const smileWorldScreen =
        document.getElementById("smileWorldScreen");

    smileWorldScreen.appendChild(gameMenuPanel);

    gameMenuPanel.classList.remove("zombie-menu");
    gameMenuPanel.classList.add("smile-menu");

    gameMenuPanel.hidden = !gameMenuPanel.hidden;

});

zombieMenuButton.addEventListener("click", () => {
    const zombieLandScreen =
        document.getElementById("zombieLandScreen");

    zombieLandScreen.appendChild(gameMenuPanel);

    gameMenuPanel.classList.add("zombie-menu");
    gameMenuPanel.hidden = !gameMenuPanel.hidden;
});

// CLOSE MENU
closeGameMenuButton.addEventListener("click", () => {

    gameMenuPanel.hidden = true;

    gameMenuPanel.classList.remove(
        "zombie-menu",
        "smile-menu"
    );

});


// OPEN INVENTORY
menuInventoryButton.addEventListener("click", () => {

    gameMenuPanel.hidden = true;

    const inventoryScreen = document.getElementById("inventoryScreen");

    const isZombieLand = !document.getElementById("zombieLandScreen").hidden;
    const isSmileWorld = !document.getElementById("smileWorldScreen").hidden;
    const isAncientRuins = !document.getElementById("ancientRuinsScreen").hidden;
    const isCastleInterior = !document.getElementById("castleInteriorScreen").hidden;
    const isKingdom = !kingdomScreen.hidden;

    inventoryScreen.classList.remove(
    "zombie-menu",
    "smile-menu",
    "ancient-ruins-menu",
    "castle-menu",
    "kingdom-menu"
);

if (isKingdom) {
    inventoryScreen.classList.add("kingdom-menu");
}

if (isZombieLand) {
    inventoryScreen.classList.add("zombie-menu");
}

if (isSmileWorld) {
    inventoryScreen.classList.add("smile-menu");
}

if (isAncientRuins) {
    inventoryScreen.classList.add("ancient-ruins-menu");
}

if (isCastleInterior) {
    inventoryScreen.classList.add("castle-menu");
}

    updateInventory();

    inventoryScreen.hidden = false;
});


// CLOSE INVENTORY
document.getElementById("closeInventoryButton").addEventListener("click", () => {

    const inventoryScreen = document.getElementById("inventoryScreen");

    inventoryScreen.hidden = true;
    inventoryScreen.classList.remove("zombie-menu");

    gameMenuPanel.hidden = false;

});

// OPEN PLAYER STATUS
document.getElementById("menuStatusButton").addEventListener("click", () => {

    gameMenuPanel.hidden = true;

    const playerStatusPopup = document.getElementById("playerStatusPopup");

    const themeClasses = [
        "zombie-menu",
        "smile-menu",
        "kingdom-menu",
        "castle-menu",
        "ancient-ruins-menu"
    ];

    playerStatusPopup.classList.remove(...themeClasses);

    if (!kingdomScreen.hidden) {
        playerStatusPopup.classList.add("kingdom-menu");
    }
    else if (!document.getElementById("castleInteriorScreen").hidden) {
        playerStatusPopup.classList.add("castle-menu");
    }
    else if (!document.getElementById("ancientRuinsScreen").hidden) {
        playerStatusPopup.classList.add("ancient-ruins-menu");
    }
    else if (!document.getElementById("zombieLandScreen").hidden) {
        playerStatusPopup.classList.add("zombie-menu");
    }
    else if (!document.getElementById("smileWorldScreen").hidden) {
        playerStatusPopup.classList.add("smile-menu");
    }

    console.log("Player Status Classes:", playerStatusPopup.className);
    console.log("Kingdom Visible:", !kingdomScreen.hidden);
    playerStatusPopup.hidden = false;
});



// OPEN PLAYER LEVEL
document.getElementById("menuLevelButton").addEventListener("click", () => {

    gameMenuPanel.hidden = true;

    const playerLevelPopup = document.getElementById("playerLevelPopup");

    const themeClasses = [
        "zombie-menu",
        "smile-menu",
        "kingdom-menu",
        "castle-menu",
        "ancient-ruins-menu"
    ];

    playerLevelPopup.classList.remove(...themeClasses);

    if (!kingdomScreen.hidden) {
        playerLevelPopup.classList.add("kingdom-menu");
    }
    else if (!document.getElementById("castleInteriorScreen").hidden) {
        playerLevelPopup.classList.add("castle-menu");
    }
    else if (!document.getElementById("ancientRuinsScreen").hidden) {
        playerLevelPopup.classList.add("ancient-ruins-menu");
    }
    else if (!document.getElementById("zombieLandScreen").hidden) {
        playerLevelPopup.classList.add("zombie-menu");
    }
    else if (!document.getElementById("smileWorldScreen").hidden) {
        playerLevelPopup.classList.add("smile-menu");
    }

    playerLevelPopup.hidden = false;
    console.log("Player Level Classes:", playerLevelPopup.className);
});


// CLOSE PLAYER STATUS
document.getElementById("closePlayerStatusButton").addEventListener("click", () => {

    const playerStatusPopup = document.getElementById("playerStatusPopup");

    playerStatusPopup.hidden = true;
    playerStatusPopup.classList.remove("zombie-menu");

    gameMenuPanel.hidden = false;
});

// CLOSE PLAYER LEVEL
document.getElementById("closePlayerLevelButton").addEventListener("click", () => {

    const playerLevelPopup = document.getElementById("playerLevelPopup");

    playerLevelPopup.hidden = true;
    playerLevelPopup.classList.remove("zombie-menu");

    gameMenuPanel.hidden = false;
});


// OPEN QUEST JOURNAL
menuQuestsButton.addEventListener("click", () => {

    gameMenuPanel.hidden = true;

    const isZombieLand = !document.getElementById("zombieLandScreen").hidden;
    const isSmileWorld = !document.getElementById("smileWorldScreen").hidden;

    questPanelContent.classList.remove("zombie-menu", "smile-menu");

    if (isZombieLand) {
        questPanelContent.classList.add("zombie-menu");
    }

    if (isSmileWorld) {
        questPanelContent.classList.add("smile-menu");
    }

    questPanelContent.hidden = false;

    questToggleButton.textContent = "📜 CLOSE QUEST JOURNAL";

    updateQuestDisplay();
});


// CLOSE QUEST JOURNAL
document.getElementById("closeQuestJournalButton").addEventListener("click", () => {

    questPanelContent.hidden = true;

    questPanelContent.classList.remove("zombie-menu");

    questToggleButton.textContent = "📜 QUEST JOURNAL";

    if (
    !storyScreen.hidden ||
    !kingdomScreen.hidden ||
    !document.getElementById("zombieLandScreen").hidden ||
    !document.getElementById("smileWorldScreen").hidden ||
    !document.getElementById("ancientRuinsScreen").hidden ||
    !document.getElementById("castleInteriorScreen").hidden
    ) {
        gameMenuPanel.hidden = false;
    }

});


// OPEN PLAYER PROFILE
let inGameProfileReturnScreen = null;

menuProfileButton.addEventListener("click", () => {

    gameMenuPanel.hidden = true;

    const zombieLandScreen = document.getElementById("zombieLandScreen");
    const smileWorldScreen = document.getElementById("smileWorldScreen");
    const ancientRuinsScreen = document.getElementById("ancientRuinsScreen");
    const castleInteriorScreen = document.getElementById("castleInteriorScreen");

    if (!storyScreen.hidden) {
        inGameProfileReturnScreen = storyScreen;
    }
    else if (!zombieLandScreen.hidden) {
        inGameProfileReturnScreen = zombieLandScreen;
    }
    else if (!smileWorldScreen.hidden) {
    inGameProfileReturnScreen = smileWorldScreen;
}
    else if (!ancientRuinsScreen.hidden) {
        inGameProfileReturnScreen = ancientRuinsScreen;
    }
    else if (!castleInteriorScreen.hidden) {
        inGameProfileReturnScreen = castleInteriorScreen;
    }
    else {
        inGameProfileReturnScreen = kingdomScreen;
    }
    profileScreen.classList.remove("zombie-menu", "smile-menu");

    if (inGameProfileReturnScreen === zombieLandScreen) {
        profileScreen.classList.add("zombie-menu");
    }

    if (inGameProfileReturnScreen === smileWorldScreen) {
        profileScreen.classList.add("smile-menu");
    }

    // KEEP SMILE WORLD VISIBLE BEHIND PLAYER PROFILE
if (inGameProfileReturnScreen !== smileWorldScreen) {
    inGameProfileReturnScreen.hidden = true;
}

updatePlayerProfile();

profileScreen.hidden = false;
});


// ANDREW CHASING SYSTEM
function updateAndrewChasing() {

    const zombieLandScreen = document.getElementById("zombieLandScreen");

    if (zombieLandScreen.hidden || andrewIsDefeated) {
        andrewIsChasing = false;
        andrewZombieBoss.classList.remove("chasing");
        return;
    }

    const zombieWorld = document.querySelector(".zombie-world");

    // GET ACTIVE PLAYER
    const activeElement = activeCharacter === 1
        ? characterOne
        : characterTwo;

    // GET PLAYER POSITION
    const playerRect = activeElement.getBoundingClientRect();
    const worldRect = zombieWorld.getBoundingClientRect();

    const playerX = playerRect.left - worldRect.left;
    const playerY = playerRect.top - worldRect.top;

    // GET ANDREW POSITION
    const andrewRect = andrewZombieBoss.getBoundingClientRect();

    let andrewX = andrewRect.left - worldRect.left;
    let andrewY = andrewRect.top - worldRect.top;

    // CALCULATE DISTANCE
    const distance = Math.hypot(
        playerX - andrewX,
        playerY - andrewY
    );

    const chaseRange = 250;

    // ATTACK WHEN ANDREW REACHES THE PLAYER
if (distance <= 45) {

    andrewIsChasing = false;
    andrewZombieBoss.classList.remove("chasing");

    // FACE THE PLAYER BEFORE ATTACKING
    const attackDirection = playerX < andrewX
        ? "walk-left"
        : "walk-right";

    andrewAttackPlayer(attackDirection);

    return;
} else {

    andrewIsAttacking = false;
    andrewZombieBoss.classList.remove("attacking");

}

    if (distance <= chaseRange && distance > 35) {

        andrewIsChasing = true;
andrewZombieBoss.classList.add("chasing");
        const dx = (playerX - andrewX) / distance;
        const dy = (playerY - andrewY) / distance;

        // DETERMINE ANDREW'S WALKING DIRECTION
const walkDirection = Math.abs(dx) > Math.abs(dy)
    ? (dx < 0 ? "walk-left" : "walk-right")
    : (dy < 0 ? "walk-up" : "walk-down");

andrewZombieBoss.classList.remove(
    "walk-down",
    "walk-up",
    "walk-left",
    "walk-right"
);

andrewZombieBoss.classList.add(walkDirection);

        const speed = 100;
        const deltaTime = 1 / 60;

        andrewX += dx * speed * deltaTime;
        andrewY += dy * speed * deltaTime;

        andrewZombieBoss.style.left = andrewX + "px";
        andrewZombieBoss.style.top = andrewY + "px";
        andrewZombieBoss.style.bottom = "auto";
        andrewZombieBoss.style.transform = "none";

    } else {

        andrewIsChasing = false;
        andrewZombieBoss.classList.remove("chasing");
    }
}

// PLAYER ATTACK FUNCTION
function attackAndrew() {

    const zombieLandScreen = document.getElementById("zombieLandScreen");

    if (zombieLandScreen.hidden || andrewIsDefeated) {
        return;
    }

    const activeElement = activeCharacter === 1
        ? characterOne
        : characterTwo;

    const playerRect = activeElement.getBoundingClientRect();
    const andrewRect = andrewZombieBoss.getBoundingClientRect();

    const playerX = playerRect.left + playerRect.width / 2;
    const playerY = playerRect.top + playerRect.height / 2;

    const andrewX = andrewRect.left + andrewRect.width / 2;
    const andrewY = andrewRect.top + andrewRect.height / 2;

    const distance = Math.hypot(
        playerX - andrewX,
        playerY - andrewY
    );

    if (distance > 110) {
        return;
    }

    andrewHealth = Math.max(0, andrewHealth - 10);

    updateAndrewHealthBar();

    if (andrewHealth <= 0) {

    andrewIsDefeated = true;

    andrewIsChasing = false;
    andrewIsAttacking = false;

    andrewZombieBoss.classList.remove("chasing", "attacking");
    andrewZombieBoss.style.animation = "none";

    // START ANDREW DEFEAT DIALOGUE
    currentDialogueMode = "andrew";
    currentDialogueIndex = 0;

    heroDialogue.classList.add("zombie-dialogue");

    heroDialogue.style.display = "block";

    showAndrewDefeatDialogueLine(0);

}
}

function andrewAttackPlayer(direction) {

    const currentTime = performance.now();

    // PREVENT REPEATED ATTACKS
    if (
        andrewIsAttacking ||
        currentTime - andrewLastAttackTime < andrewAttackCooldown
    ) {
        return;
    }

    andrewLastAttackTime = currentTime;
    andrewIsAttacking = true;

    // SET ATTACK DIRECTION
    andrewZombieBoss.classList.remove(
        "chasing",
        "attacking",
        "walk-down",
        "walk-up",
        "walk-left",
        "walk-right"
    );

    andrewZombieBoss.classList.add(direction);

    // RESTART ATTACK ANIMATION
    void andrewZombieBoss.offsetWidth;

    andrewZombieBoss.classList.add("attacking");

    // CALCULATE DAMAGE
    const damage = Math.max(1, 10 - player.defense);

    player.health = Math.max(0, player.health - damage);

    updatePlayerStatus();
    updatePlayerProfile();
}

// ANDREW ATTACK ANIMATION END
andrewZombieBoss.addEventListener("animationend", (event) => {

    if (event.animationName === "andrewAttack") {

        andrewZombieBoss.classList.remove("attacking");
        andrewIsAttacking = false;

    }

});

// ANDREW CHASING LOOP
let andrewChasingFrame = null;

function startAndrewChasingLoop() {

    if (andrewChasingFrame !== null) {
        return;
    }

    function chaseLoop() {

        if (document.getElementById("zombieLandScreen").hidden) {
            andrewChasingFrame = null;
            return;
        }

        updateAndrewChasing();

        andrewChasingFrame = requestAnimationFrame(chaseLoop);
    }

    andrewChasingFrame = requestAnimationFrame(chaseLoop);
}

// UPDATE BOSS HEALTH BAR
updateAndrewHealthBar();

// CHECK IF ANDREW IS DEFEATED
if (andrewHealth <= 0) {
    andrewIsDefeated = true;

    andrewZombieBoss.classList.remove("chasing");
    andrewZombieBoss.classList.remove("attacking");

    andrewIsChasing = false;
    andrewIsAttacking = false;

    andrewZombieBoss.style.animation = "none";
}

// PLAYER ATTACK - J KEY
document.addEventListener("keydown", (event) => {

    if (!event.key || event.key.toLowerCase() !== "j" || event.repeat) {
        return;
    }

    attackAndrew();

});

// =================================
// ANDREW DIALOGUE FINISHED
// UNLOCK SMILE WORLD
// =================================

// ANDREW INTRODUCTION FINISHED
// WAIT FOR THE 3-QUESTION CHALLENGE

// START ANDREW'S 3-QUESTION CHALLENGE
document.addEventListener("andrewIntroDialogueFinished", () => {

    hasAndrewIntroductionPlayed = true;

    andrewIsChasing = false;
    andrewIsAttacking = false;

    andrewZombieBoss.classList.remove("chasing", "attacking");

    currentAndrewQuestion = 0;
    andrewChallengeActive = true;
    andrewChallengeCompleted = false;

    showAndrewChallengeQuestion();

    andrewQuizPanel.style.display = "block";

});


document.addEventListener("andrewDialogueFinished", () => {

    // COMPLETE ZOMBIE CHALLENGE
    const reward = completeQuest("zombie_01");

    if (reward !== false) {
        addXP(reward);
        document.dispatchEvent(new Event("questUpdated"));
    }

    // RETURN TO KING'S KINGDOM
    const zombieLandScreen =
        document.getElementById("zombieLandScreen");

    zombieLandScreen.hidden = true;
    kingdomScreen.hidden = false;

    // MOVE PLAYER WORLD BACK TO KINGDOM
kingdomWorld.appendChild(gameWorld);

// RETURN MENU PANEL TO KINGDOM
kingdomScreen.appendChild(gameMenuPanel);
gameMenuPanel.classList.remove("zombie-menu");
gameMenuPanel.hidden = true;

gameKeys.clear();

});



// EXIT SMILE WORLD
document.getElementById("exitSmileWorldButton").addEventListener("click", () => {

    const smileWorldScreen = document.getElementById("smileWorldScreen");

    smileWorldScreen.hidden = true;
    kingdomScreen.hidden = false;

    // RETURN TO KINGDOM MUSIC
playWorldMusic(kingdomMusic);

    gameMenuPanel.classList.remove("smile-menu");
gameMenuPanel.hidden = true;

kingdomWorld.appendChild(gameMenuPanel);

    // RETURN PLAYER WORLD TO KINGDOM
    kingdomWorld.appendChild(gameWorld);

    gameKeys.clear();

});
