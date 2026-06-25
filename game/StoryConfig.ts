export interface CutscenePanel {
    speaker: string;
    text: string;
    align?: 'left' | 'right' | 'center';
    imageType?: 'commander' | 'monster' | 'hero' | 'alert';
}

export interface StoryStage {
    stageNumber: number;
    title: string;
    description: string;
    biomeColor: string;
    targetKills: number;
    enemySpawnRate: number;
    bossFight: boolean;
    introCutscene: CutscenePanel[];
    outroCutscene: CutscenePanel[];
}

export const STORY_CAMPAIGN: StoryStage[] = [
    {
        stageNumber: 1,
        title: "The Outbreak",
        description: "Invasive species have breached the outer perimeter.",
        biomeColor: "#27ae60",
        targetKills: 15,
        enemySpawnRate: 0.02,
        bossFight: false,
        introCutscene: [
            { speaker: "HQ", text: "Guardian, do you copy? We have multiple unauthorized biological breaches in Sector 1.", align: 'left', imageType: 'commander' },
            { speaker: "Hero", text: "I see them. They look like mutated scouts.", align: 'right', imageType: 'hero' },
            { speaker: "HQ", text: "Exterminate them before they establish a hive. Do not fail us.", align: 'left', imageType: 'commander' }
        ],
        outroCutscene: [
            { speaker: "Hero", text: "Sector 1 cleared. But the bio-signatures are leading deeper into the forest.", align: 'right', imageType: 'hero' },
            { speaker: "HQ", text: "Proceed to Sector 2. We are detecting a massive spike in toxicity.", align: 'left', imageType: 'commander' }
        ]
    },
    {
        stageNumber: 2,
        title: "Toxic Wetlands",
        description: "The flora is mutating. Survive the onslaught.",
        biomeColor: "#16a085",
        targetKills: 30,
        enemySpawnRate: 0.03,
        bossFight: false,
        introCutscene: [
            { speaker: "HQ", text: "Warning: Environmental toxins are at lethal levels. The local fauna has been corrupted.", align: 'left', imageType: 'alert' },
            { speaker: "Hero", text: "They're swarming! I'm going to need more firepower.", align: 'right', imageType: 'hero' }
        ],
        outroCutscene: [
            { speaker: "Hero", text: "That was close. The corruption is spreading fast.", align: 'right', imageType: 'hero' },
            { speaker: "HQ", text: "You must press on. We have located a heavily fortified nest ahead.", align: 'left', imageType: 'commander' }
        ]
    },
    {
        stageNumber: 3,
        title: "The Overgrowth",
        description: "A dense, corrupted jungle. Enemies are highly aggressive.",
        biomeColor: "#2c3e50",
        targetKills: 45,
        enemySpawnRate: 0.04,
        bossFight: false,
        introCutscene: [
            { speaker: "HQ", text: "You are entering the Overgrowth. Scanners indicate the presence of Elite Bio-Weapons.", align: 'left', imageType: 'commander' },
            { speaker: "Hero", text: "I can hear them clicking in the shadows. Ready to engage.", align: 'right', imageType: 'hero' }
        ],
        outroCutscene: [
            { speaker: "HQ", text: "Excellent work. However, the root of the infection lies in the subterranean caverns.", align: 'left', imageType: 'commander' }
        ]
    },
    {
        stageNumber: 4,
        title: "Subterranean Hive",
        description: "The heart of the swarm. Survive at all costs.",
        biomeColor: "#8e44ad",
        targetKills: 60,
        enemySpawnRate: 0.05,
        bossFight: false,
        introCutscene: [
            { speaker: "Hero", text: "It's completely dark down here. The walls are... breathing.", align: 'right', imageType: 'hero' },
            { speaker: "Unknown", text: "SKREEEEEEE!", align: 'center', imageType: 'monster' },
            { speaker: "HQ", text: "They know you're there! Defensive formations detected, wipe them out!", align: 'left', imageType: 'alert' }
        ],
        outroCutscene: [
            { speaker: "Hero", text: "The hive guard is down. I've reached the core.", align: 'right', imageType: 'hero' },
            { speaker: "HQ", text: "Brace yourself. The Apex Predator is emerging.", align: 'left', imageType: 'commander' }
        ]
    },
    {
        stageNumber: 5,
        title: "Apex Predator",
        description: "Destroy the source of the infection.",
        biomeColor: "#c0392b",
        targetKills: 100, // It will act as a horde/boss level
        enemySpawnRate: 0.08,
        bossFight: true,
        introCutscene: [
            { speaker: "Apex", text: "*DEAFENING ROAR*", align: 'center', imageType: 'monster' },
            { speaker: "HQ", text: "This is it, Guardian. If you fall here, the ecosystem dies with you.", align: 'left', imageType: 'commander' },
            { speaker: "Hero", text: "I'm not planning on dying today.", align: 'right', imageType: 'hero' }
        ],
        outroCutscene: [
            { speaker: "HQ", text: "Bio-signatures dropping... The infection is neutralized. You did it.", align: 'left', imageType: 'commander' },
            { speaker: "Hero", text: "Mission accomplished. Returning to base.", align: 'right', imageType: 'hero' },
            { speaker: "System", text: "CAMPAIGN COMPLETE. THANK YOU FOR PLAYING.", align: 'center', imageType: 'alert' }
        ]
    }
];
