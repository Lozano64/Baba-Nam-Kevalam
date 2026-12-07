
/* =================================
   THE LOST KINGDOM - PLAYER SYSTEM
================================= */

import { player } from "./gameState.js";


// =================================
// UPDATE PLAYER STATUS
// =================================

export function updatePlayerStatus() {

    const playerHealth = document.getElementById("playerHealth");
    const playerStrength = document.getElementById("playerStrength");
    const playerDefense = document.getElementById("playerDefense");
    const playerChapter = document.getElementById("playerChapter");

    playerHealth.textContent =
        `${player.health} / ${player.maxHealth}`;

    playerStrength.textContent = player.strength;

    playerDefense.textContent = player.defense;

    playerChapter.textContent = player.currentChapter;

}


// =================================
// UPDATE PLAYER HEALTH
// =================================

export function changePlayerHealth(amount) {

    player.health += amount;

    player.health = Math.min(
        player.health,
        player.maxHealth
    );

    player.health = Math.max(
        player.health,
        0
    );

    updatePlayerStatus();

    console.log("Current Health:", player.health);

}


// =================================
// UPDATE PLAYER STRENGTH
// =================================

export function changePlayerStrength(amount) {

    player.strength += amount;

    player.strength = Math.max(
        player.strength,
        0
    );

    updatePlayerStatus();

    console.log("Current Strength:", player.strength);

}


// =================================
// UPDATE PLAYER DEFENSE
// =================================

export function changePlayerDefense(amount) {

    player.defense += amount;

    player.defense = Math.max(
        player.defense,
        0
    );

    updatePlayerStatus();

    console.log("Current Defense:", player.defense);

}
