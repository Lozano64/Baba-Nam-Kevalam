
/* =================================
   THE LOST KINGDOM - LEVEL SYSTEM
================================= */

import { player } from "./gameState.js";
import { updatePlayerStatus } from "./player.js";


// =================================
// ADD PLAYER XP
// =================================

export function addXP(amount) {

    if (!Number.isFinite(amount) || amount <= 0) {
        return;
    }

    player.xp += amount;

    console.log("XP Gained:", amount);

    // CHECK LEVEL UP
    while (player.xp >= player.xpToNextLevel) {

        player.xp -= player.xpToNextLevel;

        levelUp();

    }

    updatePlayerStatus();
    updateXPDisplay();

}


// =================================
// PLAYER LEVEL UP
// =================================

function levelUp() {

    player.level++;

    // Increase XP requirement
    player.xpToNextLevel += 50;

    // Increase maximum health
    player.maxHealth += 10;

    // Restore health after leveling up
    player.health = player.maxHealth;

    // Increase base strength and defense
    player.baseStrength += 2;
    player.baseDefense += 1;

    // Recalculate equipment bonuses
    player.updateEquipmentStats();

    // SHOW LEVEL UP POPUP
    showLevelUpNotification();

    console.log("LEVEL UP!");
    console.log("Current Level:", player.level);

}


// =================================
// SHOW LEVEL UP POPUP
// =================================

function showLevelUpNotification() {

    const popup = document.getElementById("levelUpPopup");
    const newLevel = document.getElementById("newLevel");
    const closeButton = document.getElementById("closeLevelUp");

    if (!popup || !newLevel || !closeButton) {
        console.error("Level Up popup elements not found!");
        return;
    }

    newLevel.textContent = player.level;

    popup.hidden = false;

    // CLOSE POPUP
    closeButton.onclick = () => {
        popup.hidden = true;
    };

}


// =================================
// UPDATE XP DISPLAY
// =================================

export function updateXPDisplay() {

    const playerLevel =
        document.getElementById("playerLevel");

    const playerXP =
        document.getElementById("playerXP");

    const xpProgress =
        document.getElementById("xpProgress");

    if (!playerLevel || !playerXP || !xpProgress) {
        return;
    }

    playerLevel.textContent = player.level;

    playerXP.textContent =
        `${player.xp} / ${player.xpToNextLevel} XP`;

    const percentage =
        (player.xp / player.xpToNextLevel) * 100;

    xpProgress.style.width =
        `${percentage}%`;

}
