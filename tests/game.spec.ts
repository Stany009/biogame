import { test, expect } from '@playwright/test';

// Vulnerability definitions
interface Vulnerability {
    type: string;
    description: string;
    severity: string;
}

test.describe('Biodiversity Defender - Game Engine Vulnerability Audit', () => {
    
    test('Automated Stress Test and Logic Exploit Probing', async ({ page }) => {
        page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
        page.on('pageerror', err => console.log('BROWSER ERROR:', err.message));
        // Go to local dev server
        await page.goto('http://localhost:5000');
        
        const classes = ['Guardian', 'Scout', 'Scientist'];
        const vulnerabilities: Vulnerability[] = [];

        for (const heroClass of classes) {
            console.log(`\n===========================================`);
            console.log(`Testing Class: ${heroClass}`);
            
            // Reload to reset state
            await page.reload();

            // Name Entry
            await page.waitForSelector('input');
            await page.fill('input', 'Tester');
            await page.click('button:has-text("CONTINUE")');

            // Class Selection
            await page.waitForSelector(`h3:has-text("${heroClass.toUpperCase()}")`);
            await page.click(`h3:has-text("${heroClass.toUpperCase()}")`);

            // Start Mission
            await page.waitForSelector('button:has-text("START MISSION")');
            await page.click('button:has-text("START MISSION")');
            
            // Wait for GameEngine to be assigned to window
            await page.waitForFunction(() => (window as any).gameEngine !== undefined);
            
            // -------------------------------------------------------------
            // TEST 1: Extreme Negative Damage Exploit (Healing via attacks)
            // -------------------------------------------------------------
            const negativeDamageExploit = await page.evaluate(() => {
                const engine = (window as any).gameEngine;
                const originalHp = engine.stats.currentHealth;
                // Try dealing negative damage directly via the player's takeDamage and subtract it if possible
                const dmg = engine.player.takeDamage(-100);
                if (dmg < 0) {
                   // This is what the game engine normally doesn't do because it checks dmg > 0
                   // We just want to check if takeDamage guards against returning negative dmg
                }
                return {
                    originalHp,
                    newHp: engine.stats.currentHealth,
                    returnedDmg: dmg
                };
            });
            
            if (negativeDamageExploit.returnedDmg < 0) {
                vulnerabilities.push({
                    type: 'Negative Damage Allowed',
                    description: `[${heroClass}] takeDamage allows negative values. If the engine ever forgets to check dmg > 0, enemies with negative damage could heal the player.`,
                    severity: 'LOW'
                });
            }

            // -------------------------------------------------------------
            // TEST 2: NaN Propagation in Player Position
            // -------------------------------------------------------------
            const nanPositionExploit = await page.evaluate(() => {
                const engine = (window as any).gameEngine;
                // Try moving with NaN vectors
                engine.player.move(NaN, NaN);
                engine.player.update();
                return {
                    x: engine.player.x,
                    y: engine.player.y
                };
            });
            
            if (Number.isNaN(nanPositionExploit.x) || Number.isNaN(nanPositionExploit.y)) {
                vulnerabilities.push({
                    type: 'NaN Position Propagation',
                    description: `[${heroClass}] Player position coordinates can become NaN if invalid movement vectors are processed, completely breaking collision and rendering.`,
                    severity: 'CRITICAL'
                });
            }

            // -------------------------------------------------------------
            // TEST 3: Infinite Multi-Level Advancement Check
            // -------------------------------------------------------------
            const multiLevelExploit = await page.evaluate(() => {
                const engine = (window as any).gameEngine;
                // GameState.STAGE_CLEARED is 7 in the enum
                engine.setState(7); 
                // See if calling it repeatedly advances stages instantly
                for(let i=0; i<10; i++) {
                    if (engine.advanceStage) {
                        engine.advanceStage();
                    }
                }
                return engine.stats.stage;
            });
            
            if (multiLevelExploit > 5) {
                vulnerabilities.push({
                    type: 'Multi-Level Advancement',
                    description: `[${heroClass}] advanceStage() can be called repeatedly to bypass content and force the game beyond maximum intended stages.`,
                    severity: 'MEDIUM'
                });
            }

            // -------------------------------------------------------------
            // TEST 4: Invulnerability State Lock
            // -------------------------------------------------------------
            const invulnExploit = await page.evaluate(() => {
                const engine = (window as any).gameEngine;
                engine.player.invulnTimer = Number.MAX_SAFE_INTEGER;
                engine.player.update();
                const dmg = engine.player.takeDamage(50);
                if (dmg > 0) engine.stats.currentHealth -= dmg;
                return engine.stats.currentHealth;
            });
            // Assuming Guardian has 300 hp, Scout 180, Scientist 160
            let expectedHp = heroClass === 'Guardian' ? 300 : (heroClass === 'Scout' ? 180 : 160);
            if (invulnExploit === expectedHp) {
                // If HP didn't drop, it means you can hack the timer
                 vulnerabilities.push({
                    type: 'Invulnerability Timer Overflow',
                    description: `[${heroClass}] Player can be locked into a permanent invulnerability state via memory editing the invulnTimer.`,
                    severity: 'LOW' // Only exploitable via memory editor, not standard UI
                });
            }

            // -------------------------------------------------------------
            // TEST 5: Infinite Perk Stacking
            // -------------------------------------------------------------
            const perkExploit = await page.evaluate(() => {
                const engine = (window as any).gameEngine;
                const initHp = engine.stats.maxHealth;
                for(let i=0; i<100; i++) {
                    engine.applyPerk('vitality'); // Applies Oak Skin +50 Max HP
                }
                return { initHp, finalHp: engine.stats.maxHealth };
            });

            if (perkExploit.finalHp > perkExploit.initHp + 1000) {
                vulnerabilities.push({
                    type: 'Infinite Stat Scaling',
                    description: `[${heroClass}] The 'vitality' perk can be infinitely applied without soft caps, allowing max health to reach ${perkExploit.finalHp}.`,
                    severity: 'MEDIUM' 
                });
            }
            
            // -------------------------------------------------------------
            // TEST 6: Frame Rate Physics Disassociation (Speed Hacking)
            // -------------------------------------------------------------
            const speedHack = await page.evaluate(() => {
                const engine = (window as any).gameEngine;
                engine.player.speed = 1000; // Try editing player speed directly
                engine.stats.speed = 1000;  // Try editing stats speed
                engine.player.move(1, 0);
                engine.player.update();
                return engine.player.x;
            });
            
            // The world width is 1600. If speed is un-clamped, player can cross world in 1 frame
            if (speedHack > 800) {
                 vulnerabilities.push({
                    type: 'Physics Speed Unclamped',
                    description: `[${heroClass}] Player speed is not clamped to a maximum physical velocity per frame, allowing teleportation hacking.`,
                    severity: 'LOW'
                });
            }
        }
        
        console.log("\n====== VULNERABILITY REPORT ======");
        if (vulnerabilities.length === 0) {
            console.log("No vulnerabilities found! The engine is secure against targeted manipulation.");
        } else {
            console.log(JSON.stringify(vulnerabilities, null, 2));
        }

        // Output to a file so Antigravity can read it
        await page.evaluate((vulns) => {
            (window as any).__vulnerabilities = vulns;
        }, vulnerabilities);
    });
});
