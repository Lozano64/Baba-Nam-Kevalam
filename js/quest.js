
/* =================================
   BABA NAM KEVALAM - QUEST SYSTEM
================================= */

const QUEST_SAVE_KEY = "babaNamKevalamQuests";

export const quests = [
    {
        id: "forest_01",
        title: "First Adventure",
        description: "Explore the Mysterious Forest.",
        objective: "Complete your first forest adventure.",
        npc: "None",
        rewardXP: 50,
        status: "active"
    },
    {
        id: "kingdom_01",
        title: "Meet the King",
        description: "Travel to the King's Kingdom and meet Alex.",
        objective: "Talk to Alex, the King.",
        npc: "Alex",
        rewardXP: 100,
        status: "locked"
    },
    {
        id: "zombie_01",
        title: "Zombie Challenge",
        description: "Visit Zombie Land and face Andrew's challenge.",
        objective: "Answer 3 questions.",
        npc: "Andrew",
        rewardXP: 150,
        status: "locked"
    },
    {
        id: "clue_01",
        title: "Find the Clue",
        description: "Search for a hidden clue in the world.",
        objective: "Find the mysterious item.",
        npc: "None",
        rewardXP: 100,
        status: "locked"
    },
    {
        id: "smile_01",
        title: "Smile Challenge",
        description: "Visit Smile World and complete Tin's puzzle.",
        objective: "Complete Tin's puzzle.",
        npc: "Tin",
        rewardXP: 200,
        status: "locked"
    },
    {
    id: "baba_final_01",
    title: "The Final Revelation",
    description: "Listen to Baba Master's final message.",
    objective: "Complete the conversation with Baba Master.",
    npc: "Baba Master",
    rewardXP: 300,
    status: "locked"
}
];


// =================================
// SAVE QUEST PROGRESS
// =================================

export function saveQuestProgress() {

    try {

        const questData = quests.map(quest => ({
            id: quest.id,
            status: quest.status
        }));

        localStorage.setItem(
            QUEST_SAVE_KEY,
            JSON.stringify(questData)
        );

        console.log("Quest progress saved!");

        return true;

    } catch (error) {

        console.error("Failed to save quest progress:", error);

        return false;

    }

}


// =================================
// LOAD QUEST PROGRESS
// =================================

export function loadQuestProgress() {

    try {

        const savedData = localStorage.getItem(QUEST_SAVE_KEY);

        if (!savedData) {
            return false;
        }

        const savedQuests = JSON.parse(savedData);

        if (!Array.isArray(savedQuests)) {
            return false;
        }

        quests.forEach(quest => {

            const savedQuest = savedQuests.find(
                item => item.id === quest.id
            );

            if (
                savedQuest &&
                ["locked", "active", "completed"].includes(savedQuest.status)
            ) {
                quest.status = savedQuest.status;
            }

        });

                // RESTORE QUEST PROGRESSION
        const questProgression = {
    "forest_01": "kingdom_01",
    "kingdom_01": "zombie_01",
    "zombie_01": "clue_01",
    "clue_01": "smile_01",
    "smile_01": "baba_final_01"
};

        Object.entries(questProgression).forEach(([currentId, nextId]) => {

            const currentQuest = quests.find(q => q.id === currentId);
            const nextQuest = quests.find(q => q.id === nextId);

            if (
                currentQuest &&
                currentQuest.status === "completed" &&
                nextQuest &&
                nextQuest.status === "locked"
            ) {
                unlockQuest(nextId);
            }

        });

        saveQuestProgress();

        console.log("Quest progress loaded!");

        return true;

    } catch (error) {

        console.error("Failed to load quest progress:", error);

        return false;

    }

}


// =================================
// GET ALL QUESTS
// =================================

export function getAllQuests() {
    return quests;
}


// =================================
// GET ACTIVE QUESTS
// =================================

export function getActiveQuests() {

    return quests.filter(
        quest => quest.status === "active"
    );

}


// =================================
// COMPLETE A QUEST
// =================================

export function completeQuest(questId) {

    const quest = quests.find(
        item => item.id === questId
    );

    if (!quest || quest.status !== "active") {
        return false;
    }

    quest.status = "completed";

    const questProgression = {
    "forest_01": "kingdom_01",
    "kingdom_01": "zombie_01",
    "zombie_01": "clue_01",
    "clue_01": "smile_01",
    "smile_01": "baba_final_01"
};

    const nextQuestId = questProgression[questId];

    if (nextQuestId) {
        unlockQuest(nextQuestId);
    }

    saveQuestProgress();

    return quest.rewardXP;

}

// =================================
// GET QUEST STATUS
// =================================

export function getQuestStatus(questId) {

    const quest = quests.find(
        item => item.id === questId
    );

    return quest ? quest.status : null;

}

// =================================
// UNLOCK A QUEST
// =================================

export function unlockQuest(questId) {

    const quest = quests.find(
        item => item.id === questId
    );

    if (!quest || quest.status !== "locked") {
        return false;
    }

    quest.status = "active";

    return true;

}

export function resetQuestProgress() {

    quests.forEach((quest, index) => {
        quest.status = index === 0 ? "active" : "locked";
    });

    localStorage.removeItem(QUEST_SAVE_KEY);

    saveQuestProgress();

    console.log("Quest progress reset!");
}

// =================================
// RESTORE SAVED QUESTS ON STARTUP
// =================================

loadQuestProgress();
