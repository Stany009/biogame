import { SCREEN_WIDTH, SCREEN_HEIGHT, WORLD_WIDTH, WORLD_HEIGHT, COLORS, CLASS_CONFIG, PERKS, INVULNERABILITY_FRAMES, getQuestsForStage, BIOMES, WEAPONS, AGGRO_RANGE, DEAGGRO_RANGE, STORY_SCRIPTS } from '../constants';
import { GameState, PlayerStats, HeroClass, Perk, Quest, CharacterAppearance, Weapon, Dialogue } from '../types';
import { STORY_CAMPAIGN } from './StoryConfig';

// Helper for collision
function rectIntersect(r1: any, r2: any) {
    return !(r2.x > r1.x + r1.width || 
             r2.x + r2.width < r1.x || 
             r2.y > r1.y + r1.height || 
             r2.y + r2.height < r1.y);
}

// Pseudo random for map decor
function seededRandom(x: number, y: number) {
    return Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
}

class Decal {
    x: number;
    y: number;
    size: number;
    color: string;
    life: number;
    maxLife: number;
    type: 'footprint' | 'splatter' | 'crater';
    rotation: number;

    constructor(x: number, y: number, type: 'footprint' | 'splatter' | 'crater', color: string, size: number) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.color = color;
        this.size = size;
        this.life = type === 'footprint' ? 300 : 600; // 5s or 10s
        this.maxLife = this.life;
        this.rotation = Math.random() * Math.PI * 2;
    }

    draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
        if (this.life <= 0) return;
        const opacity = Math.min(1, this.life / 100);
        ctx.globalAlpha = opacity * 0.6;
        ctx.fillStyle = this.color;
        
        ctx.save();
        ctx.translate(this.x - cameraX, this.y - cameraY);
        ctx.rotate(this.rotation);

        if (this.type === 'footprint') {
            ctx.beginPath();
            ctx.ellipse(0, 0, this.size, this.size * 0.6, 0, 0, Math.PI * 2);
            ctx.fill();
        } else if (this.type === 'splatter') {
            ctx.beginPath();
            ctx.moveTo(0, 0);
            for(let i=0; i<8; i++) {
                const angle = (Math.PI*2/8)*i;
                const r = this.size * (0.5 + Math.random()*0.5);
                ctx.lineTo(Math.cos(angle)*r, Math.sin(angle)*r);
            }
            ctx.fill();
        } else if (this.type === 'crater') {
            ctx.fillStyle = 'rgba(0,0,0,0.4)';
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
        ctx.globalAlpha = 1.0;
    }
}

class AtmosphereParticle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    alpha: number;
    life: number;
    type: 'leaf' | 'ember' | 'spore';

    constructor(x: number, y: number, type: 'leaf' | 'ember' | 'spore') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.life = 100 + Math.random() * 100;
        
        if (type === 'leaf') {
            this.vx = (Math.random() - 0.5) * 2;
            this.vy = 0.5 + Math.random();
            this.size = 3 + Math.random() * 3;
            this.color = Math.random() > 0.5 ? '#27ae60' : '#f1c40f'; // Green or Gold
            this.alpha = 0.8;
        } else if (type === 'ember') {
            this.vx = (Math.random() - 0.5) * 1;
            this.vy = -(0.5 + Math.random());
            this.size = 1 + Math.random() * 2;
            this.color = '#e74c3c';
            this.alpha = 0.9;
        } else { // spore
            this.vx = (Math.random() - 0.5) * 0.8;
            this.vy = (Math.random() - 0.5) * 0.8;
            this.size = 2 + Math.random() * 3;
            this.color = '#9b59b6';
            this.alpha = 0.5;
        }
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        
        // Sway for leaves
        if (this.type === 'leaf') {
            this.x += Math.sin(Date.now() / 500) * 0.5;
        }
        
        this.life--;
        this.alpha = Math.min(this.alpha, this.life / 50);
    }

    draw(ctx: CanvasRenderingContext2D) {
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.fillStyle = this.color;
        
        if (this.type === 'leaf') {
            ctx.beginPath();
            ctx.ellipse(this.x, this.y, this.size, this.size/2, Date.now()/1000, 0, Math.PI*2);
            ctx.fill();
        } else {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1.0;
    }
}

class Entity {
  x: number;
  y: number;
  width: number;
  height: number;
  markedForDeletion: boolean = false;
  color: string = 'white';
  vx: number = 0;
  vy: number = 0;

  constructor(x: number, y: number, w: number, h: number) {
    this.x = x;
    this.y = y;
    this.width = w;
    this.height = h;
  }

  draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    // Basic draw fallback
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x - cameraX, this.y - cameraY, this.width, this.height);
  }

  drawShadow(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
      // Skewed shadow for depth
      ctx.save();
      ctx.translate(this.x - cameraX + this.width/2, this.y - cameraY + this.height);
      ctx.scale(1, 0.5); // Flatten
      ctx.transform(1, 0, -0.5, 1, 0, 0); // Skew
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.arc(0, 0, this.width/2, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
  }

  update() {
      this.x += this.vx;
      this.y += this.vy;
  }

  getRect() {
    return { x: this.x, y: this.y, width: this.width, height: this.height };
  }
}

class Destructible extends Entity {
  type: 'tree' | 'rock';
  hp: number;
  maxHp: number;
  colors: any;
  swayOffset: number;

  constructor(x: number, y: number, type: 'tree' | 'rock', biomeColors: any) {
    super(x, y, 50, 50); 
    this.type = type;
    this.maxHp = 30;
    this.hp = this.maxHp;
    this.colors = biomeColors;
    this.swayOffset = Math.random() * 100;
  }

  takeDamage(amount: number) {
      this.hp -= amount;
      if (this.hp <= 0) {
          this.markedForDeletion = true;
          return true;
      }
      return false;
  }

  draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
      const sx = this.x - cameraX;
      const sy = this.y - cameraY;
      const cx = sx + this.width/2;
      const cy = sy + this.height/2;

      this.drawShadow(ctx, cameraX, cameraY);

      const shake = this.hp < this.maxHp ? Math.sin(Date.now()/40) * 1.5 : 0;

      if (this.type === 'tree') {
          const sway = Math.sin((Date.now() / 800) + this.swayOffset) * 3;

          // Stump
          ctx.fillStyle = this.colors.treeTrunk; 
          ctx.fillRect(sx + 20 + shake, sy + 30, 10, 20);
          
          // Leaves - Layered Canopy
          ctx.fillStyle = this.colors.treeLeaf; // Base
          ctx.beginPath();
          ctx.arc(cx + shake + sway, cy - 10, 25, 0, Math.PI*2);
          ctx.arc(cx + shake + sway - 15, cy, 20, 0, Math.PI*2);
          ctx.arc(cx + shake + sway + 15, cy, 20, 0, Math.PI*2);
          ctx.fill();
          
          // Darker underside
          ctx.fillStyle = 'rgba(0,0,0,0.1)';
          ctx.beginPath();
          ctx.arc(cx + shake + sway, cy + 5, 20, 0, Math.PI, false);
          ctx.fill();

          // Highlight
          ctx.fillStyle = 'rgba(255,255,255,0.15)';
          ctx.beginPath();
          ctx.arc(cx + shake + sway - 5, cy - 15, 15, 0, Math.PI*2);
          ctx.fill();
          
      } else {
          // Rock - Faceted look
          ctx.fillStyle = this.colors.rock;
          ctx.beginPath();
          ctx.moveTo(sx + 10 + shake, sy + 40);
          ctx.lineTo(sx + 15 + shake, sy + 10);
          ctx.lineTo(sx + 35 + shake, sy + 5);
          ctx.lineTo(sx + 45 + shake, sy + 30);
          ctx.lineTo(sx + 40 + shake, sy + 45);
          ctx.fill();
          
          // Rock Highlight/Facet
          ctx.fillStyle = 'rgba(255,255,255,0.1)';
          ctx.beginPath();
          ctx.moveTo(sx + 15 + shake, sy + 10);
          ctx.lineTo(sx + 35 + shake, sy + 5);
          ctx.lineTo(sx + 25 + shake, sy + 25);
          ctx.fill();

          if (this.hp < this.maxHp) {
              ctx.strokeStyle = '#2c3e50';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(sx + 25 + shake, sy + 15);
              ctx.lineTo(sx + 20 + shake, sy + 30);
              ctx.lineTo(sx + 30 + shake, sy + 35);
              ctx.stroke();
          }
      }
  }
}

class Hazard extends Entity {
    type: 'vent' | 'quicksand';
    active: boolean = true;
    timer: number = 0;
    
    constructor(x: number, y: number, type: 'vent' | 'quicksand') {
        super(x, y, 0, 0);
        this.type = type;
        if (type === 'quicksand') {
            this.width = 120;
            this.height = 120;
        } else {
            this.width = 60; 
            this.height = 60;
            this.timer = Math.random() * 200; 
        }
    }

    update() {
        if (this.type === 'vent') {
            this.timer++;
            if (this.active) {
                if (this.timer > 120) {
                    this.active = false;
                    this.timer = 0;
                }
            } else {
                if (this.timer > 180) {
                    this.active = true;
                    this.timer = 0;
                }
            }
        }
    }

    draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
        const sx = this.x - cameraX;
        const sy = this.y - cameraY;

        if (this.type === 'quicksand') {
            ctx.fillStyle = '#5d4037';
            ctx.beginPath();
            ctx.ellipse(sx + this.width/2, sy + this.height/2, this.width/2, this.height/2, 0, 0, Math.PI*2);
            ctx.fill();
            ctx.strokeStyle = '#4e342e';
            ctx.lineWidth = 2;
            for(let i=1; i<4; i++) {
                ctx.beginPath();
                ctx.ellipse(sx + this.width/2, sy + this.height/2, (this.width/2)* (1 - i*0.2), (this.height/2)*(1 - i*0.2), Date.now()/1000 + i, 0, Math.PI*1.5);
                ctx.stroke();
            }
        } else {
            // Vent
            ctx.fillStyle = '#2c3e50';
            ctx.beginPath(); ctx.arc(sx+30, sy+30, 20, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#17202a';
            ctx.beginPath(); ctx.arc(sx+30, sy+30, 15, 0, Math.PI*2); ctx.fill();

            if (this.active) {
                const pulse = Math.sin(Date.now() / 200) * 10;
                const gradient = ctx.createRadialGradient(sx+30, sy+30, 10, sx+30, sy+30, 50 + pulse);
                gradient.addColorStop(0, 'rgba(46, 204, 113, 0.8)');
                gradient.addColorStop(1, 'rgba(46, 204, 113, 0)');
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(sx + 30, sy + 30, 50 + pulse, 0, Math.PI*2);
                ctx.fill();
            } else if (this.timer > 120) {
                 ctx.strokeStyle = '#f1c40f';
                 ctx.lineWidth = 2;
                 ctx.setLineDash([5, 5]);
                 ctx.beginPath(); ctx.arc(sx + 30, sy + 30, 50, 0, Math.PI*2); ctx.stroke();
                 ctx.setLineDash([]);
                 ctx.fillStyle = `rgba(241, 196, 15, ${Math.abs(Math.sin(Date.now()/100)) * 0.5})`;
                 ctx.beginPath(); ctx.arc(sx + 30, sy + 30, 50, 0, Math.PI*2); ctx.fill();
            }
        }
    }

    getHazardRect() {
        if (this.type === 'vent' && this.active) {
            return { x: this.x - 20, y: this.y - 20, width: this.width + 40, height: this.height + 40 };
        }
        return this.getRect();
    }
}

class InteractiveObject extends Entity {
  type: 'waste' | 'trap';
  hp: number;
  maxHp: number;
  
  constructor(x: number, y: number, type: 'waste' | 'trap') {
    super(x, y, 40, 40);
    this.type = type;
    this.hp = 30;
    this.maxHp = 30;
  }

  takeDamage(amount: number) {
    this.hp -= amount;
    if (this.hp <= 0) {
      this.markedForDeletion = true;
      return true;
    }
    return false;
  }

  draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
     const sx = this.x - cameraX;
     const sy = this.y - cameraY;
     ctx.shadowBlur = 15;
     ctx.shadowColor = this.type === 'waste' ? '#2ecc71' : '#c0392b';

     this.drawShadow(ctx, cameraX, cameraY);

     if (this.type === 'waste') {
        const gradient = ctx.createLinearGradient(sx, sy, sx+30, sy);
        gradient.addColorStop(0, '#2c3e50');
        gradient.addColorStop(0.5, '#34495e');
        gradient.addColorStop(1, '#2c3e50');
        ctx.fillStyle = gradient;
        ctx.fillRect(sx + 5, sy + 5, 30, 35);
        ctx.fillStyle = '#1a252f';
        ctx.fillRect(sx + 5, sy + 15, 30, 2);
        ctx.fillRect(sx + 5, sy + 28, 30, 2);
        ctx.fillStyle = '#2ecc71';
        ctx.beginPath();
        ctx.ellipse(sx + 20, sy + 5, 15, 5, 0, 0, Math.PI*2);
        ctx.fill();
        if (Math.floor(Date.now() / 500) % 2 === 0) {
           ctx.fillRect(sx + 10, sy + 10, 4, 15);
        }
        ctx.fillStyle = '#f1c40f';
        ctx.font = '10px Arial';
        ctx.fillText('☣', sx + 14, sy + 28);
     } else {
        ctx.fillStyle = '#7f8c8d'; 
        ctx.beginPath(); ctx.arc(sx + 20, sy + 20, 15, 0, Math.PI*2); ctx.fill();
        ctx.strokeStyle = '#95a5a6';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sx+20, sy+20, 12, 0, Math.PI, true); 
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx+20, sy+20, 12, 0, Math.PI, false);
        ctx.stroke();
        ctx.fillStyle = '#c0392b'; 
        ctx.beginPath(); ctx.arc(sx + 20, sy + 20, 3, 0, Math.PI*2); ctx.fill();
     }
     ctx.shadowBlur = 0;
     
     if (this.hp < this.maxHp) {
        ctx.fillStyle = 'red';
        ctx.fillRect(sx, sy - 8, 40, 4);
        ctx.fillStyle = '#fff';
        ctx.fillRect(sx, sy - 8, 40 * (this.hp / this.maxHp), 4);
     }
  }
}

class Particle extends Entity {
  life: number;
  maxLife: number;
  scaleSpeed: number;

  constructor(x: number, y: number, w: number, color: string, life: number) {
      super(x, y, w, w);
      this.color = color;
      this.life = life;
      this.maxLife = life;
      this.scaleSpeed = Math.random() * 0.1;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vx *= 0.9;
    this.vy *= 0.9;
    this.life--;
    if (this.life <= 0) this.markedForDeletion = true;
    if (this.width > 0.5) {
        this.width -= this.scaleSpeed;
        if(this.width < 0) this.width = 0;
    }
  }

  draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    ctx.globalAlpha = Math.max(0, this.life / this.maxLife);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x - cameraX, this.y - cameraY, Math.max(0, this.width), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }
}

class Pickup extends Entity {
  value: number;
  bobOffset: number;
  type: 'health' | 'weakness' | 'weapon';
  weapon?: Weapon;

  constructor(x: number, y: number, value: number, type: 'health' | 'weakness' | 'weapon' = 'health', weapon?: Weapon) {
    super(x, y, 20, 20);
    this.value = value;
    this.type = type;
    this.weapon = weapon;
    this.bobOffset = Math.random() * 100;
  }

  draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
      const bob = Math.sin((Date.now() / 200) + this.bobOffset) * 5;
      const sx = this.x - cameraX;
      const sy = this.y - cameraY + bob;
      const glowColor = this.type === 'weapon' ? this.weapon?.color : this.type === 'health' ? '#e74c3c' : '#8e44ad';
      ctx.shadowBlur = 20;
      ctx.shadowColor = glowColor || '#fff';

      if (this.type === 'health') {
          ctx.fillStyle = '#e74c3c';
          const hx = sx + 10, hy = sy + 10;
          ctx.beginPath();
          ctx.moveTo(hx, hy + 6);
          ctx.bezierCurveTo(hx - 6, hy, hx - 6, hy - 6, hx, hy - 6);
          ctx.bezierCurveTo(hx + 6, hy - 6, hx + 6, hy, hx, hy + 6);
          ctx.fill();
      } else if (this.type === 'weakness') {
          ctx.fillStyle = '#8e44ad'; 
          ctx.fillRect(sx+4, sy+4, 12, 12);
          ctx.fillStyle = '#00ffff';
          ctx.fillRect(sx+6, sy+6, 2, 8);
          ctx.fillRect(sx+10, sy+6, 2, 8);
      } else if (this.type === 'weapon' && this.weapon) {
          ctx.fillStyle = this.weapon.color;
          ctx.beginPath(); ctx.arc(sx+10, sy+10, 8, 0, Math.PI*2); ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.stroke();
      }
      ctx.shadowBlur = 0;
  }
}

class FloatingText extends Entity {
  text: string;
  life: number = 60;
  initialLife: number = 60;
  scale: number = 1;

  constructor(x: number, y: number, text: string, color: string) {
    super(x, y, 0, 0);
    this.text = text;
    this.color = color;
    this.vy = -1.5; 
    this.vx = (Math.random() - 0.5) * 1; 
  }

  update() {
    super.update();
    this.life--;
    if (this.life <= 0) this.markedForDeletion = true;
    if (this.life > 50) this.scale = 1 + (60 - this.life) * 0.05;
    else this.scale = 1;
  }

  draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.life / this.initialLife);
    ctx.translate(this.x - cameraX, this.y - cameraY);
    ctx.scale(this.scale, this.scale);
    ctx.font = 'bold 12px "Press Start 2P"';
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 3;
    ctx.strokeText(this.text, 0, 0);
    ctx.fillStyle = this.color;
    ctx.fillText(this.text, 0, 0);
    ctx.restore();
  }
}

class Projectile extends Entity {
  damage: number;
  angle: number;
  speed: number = 5; 
  isEnemy: boolean;
  trail: {x:number, y:number}[] = [];

  constructor(x: number, y: number, damage: number, angle: number, isEnemy: boolean = false) {
    super(x, y, 12, 12);
    this.damage = damage;
    this.angle = angle;
    this.isEnemy = isEnemy;
    this.color = isEnemy ? '#e74c3c' : '#00ffff';
    this.vx = Math.cos(angle) * this.speed;
    this.vy = Math.sin(angle) * this.speed;
  }

  update() {
    this.trail.push({x: this.x, y: this.y});
    if (this.trail.length > 8) this.trail.shift();
    super.update();
    if (this.x < 0 || this.x > WORLD_WIDTH || this.y < 0 || this.y > WORLD_HEIGHT) {
        this.markedForDeletion = true;
    }
  }

  draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = this.color;
      for (let i = 0; i < this.trail.length; i++) {
          const t = this.trail[i];
          const scale = i / this.trail.length;
          ctx.beginPath();
          ctx.arc(t.x - cameraX, t.y - cameraY, 3 + scale * 3, 0, Math.PI*2);
          ctx.fill();
      }
      ctx.globalAlpha = 1.0;
      const pulse = Math.sin(Date.now() / 50) * 2;
      ctx.shadowBlur = 15;
      ctx.shadowColor = this.color;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(this.x - cameraX, this.y - cameraY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.arc(this.x - cameraX, this.y - cameraY, 8 + pulse, 0, Math.PI*2);
      ctx.fill();
      ctx.shadowBlur = 0;
  }
}

class Player extends Entity {
  heroClass: HeroClass;
  speed: number;
  appearance: CharacterAppearance;
  attackRange: number; 
  isAttacking: boolean = false;
  isBlocking: boolean = false;
  isDashing: boolean = false;
  attackTimer: number = 0;
  attackCooldown: number = 0;
  dashCooldown: number = 0;
  dashTimer: number = 0;
  invulnTimer: number = 0;
  facingAngle: number = 0;
  walkCycle: number = 0;
  config: any;
  equippedWeapon: Weapon | null = null;
  footprintTimer: number = 0;

  constructor(heroClass: HeroClass, appearance: CharacterAppearance) {
    super(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 40, 40);
    this.heroClass = heroClass;
    this.appearance = appearance;
    this.config = JSON.parse(JSON.stringify(CLASS_CONFIG[heroClass]));
    this.color = this.config.color;
    this.speed = this.config.speed;
    this.attackRange = this.config.attackRange;
  }

  move(dx: number, dy: number) {
    if (this.isDashing) return;
    let moveSpeed = this.speed;
    if (this.isBlocking) moveSpeed *= 0.3; 
    if (this.isAttacking) moveSpeed *= 0.5;
    const length = Math.sqrt(dx * dx + dy * dy);
    if (length > 1) {
        dx /= length;
        dy /= length;
    }
    this.vx = dx * moveSpeed;
    this.vy = dy * moveSpeed;
  }

  dash() {
      if (this.dashCooldown > 0 || this.isBlocking) return;
      this.isDashing = true;
      this.dashCooldown = 60; 
      let dashAngle = this.facingAngle;
      if (this.vx !== 0 || this.vy !== 0) {
          dashAngle = Math.atan2(this.vy, this.vx);
      }
      const dashSpeed = 8;
      this.vx = Math.cos(dashAngle) * dashSpeed;
      this.vy = Math.sin(dashAngle) * dashSpeed;
      this.dashTimer = 12; // 200ms at 60fps
  }

  attack() {
    if (this.attackCooldown > 0 || this.isBlocking || this.isDashing) return false;
    this.isAttacking = true;
    this.attackTimer = 15;
    let baseCooldown = this.config.attackCooldown;
    if (this.equippedWeapon) {
        baseCooldown *= this.equippedWeapon.cooldownMult;
    }
    this.attackCooldown = baseCooldown;
    return true;
  }

  block(active: boolean) {
      if (this.isDashing || this.isAttacking) return;
      this.isBlocking = active;
  }

  takeDamage(amount: number) {
      if (this.invulnTimer > 0 || this.isDashing) return 0;
      let actualDamage = amount;
      if (this.isBlocking) {
          actualDamage = Math.floor(amount * 0.2); 
      }
      if (actualDamage > 0) {
          this.invulnTimer = INVULNERABILITY_FRAMES;
      }
      return actualDamage;
  }

  update() {
    if (this.x < 0) this.x = 0;
    if (this.y < 0) this.y = 0;
    if (this.x > WORLD_WIDTH - this.width) this.x = WORLD_WIDTH - this.width;
    if (this.y > WORLD_HEIGHT - this.height) this.y = WORLD_HEIGHT - this.height;
    super.update();
    if (this.vx !== 0 || this.vy !== 0) {
        this.walkCycle += 0.3;
        this.footprintTimer++;
    }
    if (this.dashCooldown > 0) this.dashCooldown--;
    if (this.dashTimer > 0) {
        this.dashTimer--;
        if (this.dashTimer <= 0) {
            this.isDashing = false;
            this.vx = 0;
            this.vy = 0;
        }
    }
    if (this.attackCooldown > 0) this.attackCooldown--;
    if (this.attackTimer > 0) {
        this.attackTimer--;
        if (this.attackTimer <= 0) this.isAttacking = false;
    }
    if (this.invulnTimer > 0) this.invulnTimer--;
  }

  draw(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    const screenX = this.x - cx;
    const screenY = this.y - cy;
    const centerX = screenX + this.width/2;
    const centerY = screenY + this.height/2;
    
    this.drawShadow(ctx, cx, cy);

    if (this.isBlocking) {
        ctx.strokeStyle = COLORS.SHIELD;
        ctx.lineWidth = 3;
        ctx.shadowBlur = 10;
        ctx.shadowColor = COLORS.SHIELD;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 45, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(52, 152, 219, 0.2)';
        ctx.fill();
        ctx.shadowBlur = 0;
    }
    if (this.invulnTimer > 0 && Math.floor(Date.now() / 50) % 2 === 0) return;
    ctx.save();
    ctx.translate(centerX, centerY);
    if (this.vx === 0 && this.vy === 0) {
        const breath = 1 + Math.sin(Date.now() / 500) * 0.02;
        ctx.scale(1, breath);
    }
    ctx.rotate(this.facingAngle);
    if (this.heroClass === HeroClass.GUARDIAN) this.drawGuardian(ctx);
    else if (this.heroClass === HeroClass.SCOUT) this.drawScout(ctx);
    else this.drawScientist(ctx);
    ctx.restore();
  }

  drawGuardian(ctx: CanvasRenderingContext2D) {
      const walkOffset = Math.sin(this.walkCycle) * 5;
      ctx.fillStyle = '#1e272e'; 
      ctx.beginPath(); ctx.arc(-10 + walkOffset, 10, 6, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(-10 - walkOffset, -10, 6, 0, Math.PI*2); ctx.fill();
      
      // Body (Replaced roundRect with path for safety)
      ctx.fillStyle = this.appearance.primaryColor;
      ctx.beginPath();
      ctx.moveTo(-10, -18);
      ctx.lineTo(10, -18);
      ctx.quadraticCurveTo(15, -18, 15, -13);
      ctx.lineTo(15, 13);
      ctx.quadraticCurveTo(15, 18, 10, 18);
      ctx.lineTo(-10, 18);
      ctx.quadraticCurveTo(-15, 18, -15, 13);
      ctx.lineTo(-15, -13);
      ctx.quadraticCurveTo(-15, -18, -10, -18);
      ctx.fill();
      
      ctx.fillStyle = '#2c3e50'; 
      ctx.beginPath(); ctx.arc(0, -18, 12, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 18, 12, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = this.appearance.primaryColor;
      ctx.beginPath(); ctx.arc(0, -18, 8, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, 18, 8, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = this.appearance.secondaryColor;
      ctx.beginPath(); ctx.arc(5, 0, 12, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = this.appearance.primaryColor;
      ctx.beginPath(); ctx.arc(2, 0, 8, 0, Math.PI*2); ctx.fill();
      ctx.save(); ctx.translate(5, -22); ctx.rotate(-0.2); 
      ctx.fillStyle = '#bdc3c7'; ctx.strokeStyle = '#2c3e50'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.rect(-10, -5, 25, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COLORS.SHIELD; ctx.beginPath(); ctx.arc(2, 1, 3, 0, Math.PI*2); ctx.fill(); ctx.restore();
      ctx.save();
      if (this.isAttacking) { ctx.translate(15, 20); ctx.rotate(0.5); } else { ctx.translate(5, 20); }
      if (this.equippedWeapon) { ctx.fillStyle = this.equippedWeapon.color; ctx.strokeStyle = '#fff'; } else { ctx.fillStyle = '#5d6d7e'; ctx.strokeStyle = '#2c3e50'; }
      ctx.fillRect(0, -3, 20, 6);
      ctx.fillStyle = this.equippedWeapon ? this.equippedWeapon.color : '#95a5a6'; 
      ctx.fillRect(18, -8, 12, 16); ctx.strokeRect(18, -8, 12, 16); ctx.restore();
  }

  drawScout(ctx: CanvasRenderingContext2D) {
      const walkOffset = Math.sin(this.walkCycle * 1.5) * 6; 
      ctx.fillStyle = '#6e2c00'; ctx.fillRect(-15 + walkOffset, 8, 8, 6); ctx.fillRect(-15 - walkOffset, -14, 8, 6);
      ctx.fillStyle = this.appearance.primaryColor; ctx.beginPath(); ctx.ellipse(-5, 0, 14, 12, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = this.appearance.primaryColor; ctx.filter = 'brightness(80%)';
      ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(-10, -12); ctx.lineTo(-15, 0); ctx.lineTo(-10, 12); ctx.fill(); ctx.filter = 'none';
      ctx.fillStyle = this.appearance.secondaryColor; ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI*2); ctx.fill();
      if (this.vx !== 0 || this.vy !== 0) {
         ctx.fillStyle = '#f1c40f'; ctx.beginPath(); const sway = Math.sin(this.walkCycle)*5;
         ctx.moveTo(-10, 0); ctx.lineTo(-35, -5 + sway); ctx.lineTo(-35, 5 + sway); ctx.fill();
      }
      const wColor = this.equippedWeapon ? this.equippedWeapon.color : '#ecf0f1';
      ctx.save(); ctx.translate(10, -12); if (this.isAttacking) ctx.translate(10, 0); ctx.rotate(-0.5);
      ctx.fillStyle = wColor; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(15, -2); ctx.lineTo(0, -4); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(10, 12); if (this.isAttacking) ctx.translate(10, 0); ctx.rotate(0.5);
      ctx.fillStyle = wColor; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(15, 2); ctx.lineTo(0, 4); ctx.fill(); ctx.restore();
  }

  drawScientist(ctx: CanvasRenderingContext2D) {
      const walkOffset = Math.sin(this.walkCycle) * 3;
      ctx.fillStyle = '#ecf0f1'; 
      ctx.beginPath(); ctx.moveTo(-10, -10); ctx.lineTo(-25, -15 + walkOffset); ctx.lineTo(-10, 0); ctx.lineTo(-25, 15 - walkOffset); ctx.lineTo(-10, 10); ctx.fill();
      ctx.fillStyle = this.appearance.primaryColor; ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#ecf0f1'; ctx.beginPath(); ctx.arc(-5, -10, 6, 0, Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(-5, 10, 6, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = this.appearance.secondaryColor; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#2c3e50'; ctx.fillRect(-2, -10, 4, 20);
      ctx.fillStyle = '#00ffff'; ctx.beginPath(); ctx.arc(6, -4, 4, 0, Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(6, 4, 4, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#7f8c8d'; ctx.fillRect(-22, -10, 10, 20);
      ctx.fillStyle = Math.floor(Date.now() / 200) % 2 === 0 ? '#e74c3c' : '#555'; ctx.beginPath(); ctx.arc(-17, -5, 2, 0, Math.PI*2); ctx.fill();
      ctx.save(); ctx.translate(10, 15); if (this.isAttacking) ctx.translate(-2, 0); 
      ctx.fillStyle = '#2e4053'; ctx.fillRect(0, -3, 15, 6);
      ctx.fillStyle = this.equippedWeapon ? this.equippedWeapon.color : '#3498db'; ctx.fillRect(5, -1, 8, 2); ctx.restore();
  }
}

class Enemy extends Entity {
  type: string;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  level: number;
  stage: number;
  aiState: 'IDLE' | 'CHASE' | 'TELEGRAPH' | 'ATTACK' | 'COOLDOWN' | 'DASH' = 'IDLE'; 
  stateTimer: number = 0;
  telegraphTarget: { x: number, y: number } | null = null;
  animFrame: number = 0;
  dashCooldown: number = 0;
  spawnedCompanions: boolean = false;

  constructor(x: number, y: number, type: string, level: number, stage: number) {
    super(x, y, 40, 40);
    this.type = type;
    this.level = level;
    this.stage = stage;
    this.animFrame = Math.random() * 100;
    
    const baseHp = 30 + (level * 10) + (stage * 15);
    const baseDmg = 5 + (level * 2) + (stage * 2);
    
    this.maxHp = baseHp;
    this.hp = baseHp;
    this.damage = baseDmg;
    this.speed = 1.0 + (Math.random() * 0.4); // Increased from 0.7 base

    if (type.startsWith('boss')) {
        this.maxHp = baseHp * 15; // Increased from 8 to 15
        this.damage = baseDmg * 2;
        this.speed = 1.0; // Increased from 0.6 to 1.0
        
        if (type === 'boss_treant') {
            this.width = 120;
            this.height = 120;
            this.color = '#27ae60';
        } else if (type === 'boss_tank') {
            this.width = 140;
            this.height = 100;
            this.color = '#7f8c8d';
            this.speed = 0.7; // Increased from 0.4
        } else if (type === 'boss_director') {
            this.width = 90;
            this.height = 90;
            this.color = '#8e44ad';
            this.speed = 1.3; // Increased from 0.8
        } else if (type === 'boss_frost') {
            this.width = 130;
            this.height = 130;
            this.color = '#5dade2';
            this.speed = 0.9;
        } else if (type === 'boss_leviathan') {
            this.width = 150;
            this.height = 120;
            this.color = '#16a085';
            this.speed = 1.1;
        }
        this.hp = this.maxHp;
    } else if (type === 'tank') {
        this.width = 60;
        this.height = 60;
        this.maxHp = baseHp * 2.5;
        this.hp = this.maxHp;
        this.speed = 0.4;
        this.color = '#7f8c8d';
    } else if (type === 'drone') {
        this.width = 30;
        this.height = 30;
        this.maxHp = baseHp * 0.5;
        this.hp = this.maxHp;
        this.speed = 1.2;
        this.color = '#f1c40f';
    } else if (type === 'spitter') {
        this.width = 40;
        this.height = 40;
        this.maxHp = baseHp * 0.8;
        this.color = '#e67e22';
    } else if (type === 'logger') {
        this.width = 45;
        this.height = 45;
        this.maxHp = baseHp * 1.5;
        this.speed = 0.8;
        this.color = '#95a5a6';
    } else {
        this.width = 35;
        this.height = 35;
        this.color = '#c0392b';
    }
  }

  takeDamage(amount: number) {
      this.hp -= amount;
      if (this.hp < 0) this.hp = 0;
      if (this.aiState === 'IDLE') this.aiState = 'CHASE';
      if (this.hp <= 0) {
          this.markedForDeletion = true;
          return true;
      }
      return false;
  }

  updateAI(player: Player, engine: GameEngine) {
      this.update();
      if (this.x < 0) this.x = 0;
      if (this.y < 0) this.y = 0;
      if (this.x > WORLD_WIDTH - this.width) this.x = WORLD_WIDTH - this.width;
      if (this.y > WORLD_HEIGHT - this.height) this.y = WORLD_HEIGHT - this.height;
      this.animFrame++;

      const dx = player.x - this.x;
      const dy = player.y - this.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      
      if (this.aiState === 'IDLE') {
          if (Math.random() < 0.02) {
              this.vx = (Math.random() - 0.5) * 0.5;
              this.vy = (Math.random() - 0.5) * 0.5;
          }
          
          const effectiveAggro = (this.type.startsWith('boss') || this.type === 'logger' || this.type === 'tank') ? 2000 : AGGRO_RANGE;

          if (dist < effectiveAggro) {
              this.aiState = 'CHASE';
              engine.floatingTexts.push(new FloatingText(this.x, this.y - 20, "!", '#e74c3c'));
          }
      } 
      else if (this.aiState === 'CHASE') {
          if (dist > DEAGGRO_RANGE && !this.type.startsWith('boss')) {
              this.aiState = 'IDLE';
              this.vx = 0; this.vy = 0;
              return;
          }

          // Boss dash/teleport mechanic
          if (this.type.startsWith('boss')) {
              this.dashCooldown--;
              if (this.dashCooldown <= 0 && dist > 200 && dist < 600) {
                  // Dash towards player
                  this.aiState = 'DASH';
                  this.stateTimer = 15; // Duration of dash
                  this.vx = (dx/dist) * this.speed * 8; // Fast dash
                  this.vy = (dy/dist) * this.speed * 8;
                  this.dashCooldown = 180 + Math.random() * 120; // 3-5 second cooldown
                  engine.floatingTexts.push(new FloatingText(this.x, this.y - 30, "DASH!", '#f39c12'));
                  return;
              }
          }

          if (dist < 1) {
              this.vx = 0;
              this.vy = 0;
          } else {
              if (this.type === 'spitter' || this.type === 'drone') {
                  const idealDist = 250;
                  if (dist < idealDist - 50) {
                       this.vx = -(dx/dist) * this.speed;
                       this.vy = -(dy/dist) * this.speed;
                  } else if (dist > idealDist + 50) {
                       this.vx = (dx/dist) * this.speed;
                       this.vy = (dy/dist) * this.speed;
                  } else {
                       this.vx = -(dy/dist) * this.speed * 0.5;
                       this.vy = (dx/dist) * this.speed * 0.5;
                  }
              } else {
                  this.vx = (dx/dist) * this.speed;
                  this.vy = (dy/dist) * this.speed;
              }
          }

          if (this.stateTimer <= 0) {
              if (this.type === 'boss_treant' && dist < 400) {
                   this.aiState = 'TELEGRAPH';
                   this.stateTimer = 90; 
                   this.vx = 0; this.vy = 0;
              } else if ((this.type === 'tank' || this.type === 'boss_tank') && dist < 350) {
                   this.aiState = 'TELEGRAPH';
                   this.stateTimer = 60; 
                   this.telegraphTarget = { x: dx, y: dy }; 
                   this.vx = 0; this.vy = 0;
              } else if (this.type === 'boss_director' && dist < 500) {
                   this.aiState = 'TELEGRAPH';
                   this.stateTimer = 45;
                   this.vx = 0; this.vy = 0;
              } else if (this.type.startsWith('boss_frost') && dist < 450) {
                   this.aiState = 'TELEGRAPH';
                   this.stateTimer = 70;
                   this.vx = 0; this.vy = 0;
              } else if (this.type.startsWith('boss_leviathan') && dist < 500) {
                   this.aiState = 'TELEGRAPH';
                   this.stateTimer = 55;
                   this.vx = 0; this.vy = 0;
              } else if ((this.type === 'spitter' || this.type === 'drone') && dist < 350) {
                   this.aiState = 'TELEGRAPH';
                   this.stateTimer = 45; 
                   this.vx = 0; this.vy = 0;
              }
          } else {
              this.stateTimer--;
          }

      } else if (this.aiState === 'DASH') {
          // Boss dash state
          this.stateTimer--;
          if (this.stateTimer <= 0) {
              this.vx *= 0.3; // Slow down
              this.vy *= 0.3;
              this.aiState = 'CHASE';
          }
      } else if (this.aiState === 'TELEGRAPH') {
          this.stateTimer--;
          if (this.stateTimer <= 0) {
              this.aiState = 'ATTACK';
              if (this.type === 'boss_treant') {
                  for(let i=0; i<12; i++) {
                       const angle = (Math.PI * 2 / 12) * i;
                       engine.projectiles.push(new Projectile(this.x + this.width/2, this.y + this.height/2, this.damage, angle, true));
                  }
                  this.stateTimer = 120; 
              } else if (this.type === 'boss_tank' || this.type === 'tank') {
                  const angle = Math.atan2(this.telegraphTarget!.y, this.telegraphTarget!.x);
                  const speed = this.type === 'boss_tank' ? 20 : 15;
                  this.vx = Math.cos(angle) * speed;
                  this.vy = Math.sin(angle) * speed;
                  this.stateTimer = 20; 
              } else if (this.type === 'boss_director') {
                  // Rapid fire burst
                  for(let i=0; i<3; i++) {
                      setTimeout(() => {
                          const angle = Math.atan2(player.y - this.y, player.x - this.x) + (Math.random()-0.5)*0.2;
                          engine.projectiles.push(new Projectile(this.x + this.width/2, this.y + this.height/2, this.damage, angle, true));
                      }, i * 100);
                  }
                  this.stateTimer = 100;
              } else if (this.type === 'boss_frost') {
                  // Ice shard spread
                  for(let i=0; i<8; i++) {
                      const angle = (Math.PI * 2 / 8) * i + Math.random() * 0.3;
                      engine.projectiles.push(new Projectile(this.x + this.width/2, this.y + this.height/2, this.damage, angle, true));
                  }
                  this.stateTimer = 110;
              } else if (this.type === 'boss_leviathan') {
                  // Water blast wave
                  for(let i=0; i<16; i++) {
                      const angle = (Math.PI * 2 / 16) * i;
                      engine.projectiles.push(new Projectile(this.x + this.width/2, this.y + this.height/2, this.damage, angle, true));
                  }
                  this.stateTimer = 130;
              } else if (this.type === 'spitter' || this.type === 'drone') {
                   const angle = Math.atan2(dy, dx);
                   engine.projectiles.push(new Projectile(this.x + this.width/2, this.y + this.height/2, this.damage, angle, true));
                   this.stateTimer = 60; 
              } else {
                   this.aiState = 'CHASE';
              }

              // Spawn companions at 50% health for bosses
              if (this.type.startsWith('boss') && !this.spawnedCompanions && this.hp < this.maxHp * 0.5) {
                  this.spawnedCompanions = true;
                  engine.floatingTexts.push(new FloatingText(this.x, this.y - 60, "SUMMONING BACKUP!", '#e74c3c'));
                  
                  // Spawn 3-4 companion enemies
                  const companionCount = 3 + Math.floor(Math.random() * 2);
                  for(let i = 0; i < companionCount; i++) {
                      const angle = (Math.PI * 2 / companionCount) * i;
                      const spawnDist = 150;
                      const cx = this.x + Math.cos(angle) * spawnDist;
                      const cy = this.y + Math.sin(angle) * spawnDist;
                      
                      let companionType = 'drone';
                      if (Math.random() < 0.4) companionType = 'tank';
                      else if (Math.random() < 0.3) companionType = 'spitter';
                      
                      const companion = new Enemy(cx, cy, companionType, this.level, this.stage);
                      companion.aiState = 'CHASE'; // Start aggressive
                      engine.enemies.push(companion);
                  }
              }
          }
      } else if (this.aiState === 'ATTACK') {
           if (this.type === 'tank' || this.type === 'boss_tank') {
               this.stateTimer--;
               if (this.stateTimer <= 0) {
                   this.vx = 0; this.vy = 0;
                   this.aiState = 'COOLDOWN';
                   this.stateTimer = 90;
               }
           } else {
               this.aiState = 'COOLDOWN';
           }
      } else if (this.aiState === 'COOLDOWN') {
          this.stateTimer--;
          if (this.stateTimer <= 0) {
              this.aiState = 'CHASE';
              this.stateTimer = Math.random() * 100 + 100;
          } else {
              if (dist > 1) {
                  this.vx = (dx/dist) * this.speed * 0.5;
                  this.vy = (dy/dist) * this.speed * 0.5;
              }
          }
      }
  }

  draw(ctx: CanvasRenderingContext2D, cameraX: number, cameraY: number) {
      const sx = this.x - cameraX;
      const sy = this.y - cameraY;
      const cx = sx + this.width/2;
      const cy = sy + this.height/2;
      
      this.drawShadow(ctx, cameraX, cameraY);

      if (this.aiState === 'CHASE' || this.aiState === 'TELEGRAPH') {
          ctx.font = '10px Arial';
          ctx.fillStyle = 'red';
          ctx.fillText('!', sx + this.width/2 - 2, sy - 15);
      }

      if (this.hp < this.maxHp) {
          ctx.fillStyle = '#c0392b';
          ctx.fillRect(sx, sy - 12, this.width, 4);
          ctx.fillStyle = '#2ecc71';
          ctx.fillRect(sx, sy - 12, this.width * (this.hp / this.maxHp), 4);
      }

      if (this.aiState === 'TELEGRAPH') {
          ctx.save();
          ctx.strokeStyle = 'rgba(231, 76, 60, 0.6)';
          ctx.fillStyle = 'rgba(231, 76, 60, 0.2)';
          ctx.lineWidth = 2;
          
          if (this.type === 'boss_treant') {
              ctx.beginPath();
              ctx.arc(cx, cy, 100, 0, Math.PI*2);
              ctx.fill(); ctx.stroke();
          } else if (this.type === 'boss_director') {
              ctx.beginPath();
              ctx.arc(cx, cy, 150, 0, Math.PI*2);
              ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(Date.now()/200)*150, cy + Math.sin(Date.now()/200)*150);
              ctx.stroke();
          } else if ((this.type === 'tank' || this.type === 'boss_tank') && this.telegraphTarget) {
              const angle = Math.atan2(this.telegraphTarget.y, this.telegraphTarget.x);
              ctx.translate(cx, cy);
              ctx.rotate(angle);
              ctx.fillRect(0, -this.width/2, this.type === 'boss_tank' ? 300 : 200, this.width);
              ctx.strokeRect(0, -this.width/2, this.type === 'boss_tank' ? 300 : 200, this.width);
          } else {
              ctx.beginPath();
              ctx.moveTo(cx, cy);
              ctx.arc(cx, cy, 40, 0, Math.PI*2); 
              ctx.fill(); ctx.stroke();
          }
          ctx.restore();
      }

      ctx.save();
      ctx.translate(cx, cy);
      if (this.vx < 0) ctx.scale(-1, 1);

      if (this.type === 'boss_treant') this.drawBossTreant(ctx);
      else if (this.type === 'boss_tank') this.drawBossTank(ctx);
      else if (this.type === 'boss_director') this.drawBossDirector(ctx);
      else if (this.type === 'boss_frost') this.drawBossFrost(ctx);
      else if (this.type === 'boss_leviathan') this.drawBossLeviathan(ctx);
      else if (this.type === 'drone') this.drawDrone(ctx);
      else if (this.type === 'tank') this.drawTank(ctx);
      else if (this.type === 'spitter') this.drawSpitter(ctx);
      else if (this.type === 'logger') this.drawLogger(ctx);
      else this.drawInvasive(ctx);

      ctx.restore();
  }

  drawInvasive(ctx: CanvasRenderingContext2D) {
    const legOffset = Math.sin(this.animFrame * 0.8) * 5;
    ctx.strokeStyle = '#5c1919'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(5, 5); ctx.lineTo(15, 10 - legOffset); ctx.lineTo(25, 20); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(18, 0); ctx.lineTo(28, 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -5); ctx.lineTo(15, -10 + legOffset); ctx.lineTo(25, -15); ctx.stroke();
    ctx.save(); ctx.scale(1, -1);
    ctx.strokeStyle = '#3e1010'; 
    ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(10, 12 - legOffset); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, 5); ctx.lineTo(15, 15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 5); ctx.lineTo(20, 12 - legOffset); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#922b21'; ctx.beginPath(); ctx.ellipse(-8, 0, 14, 10, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#7b241c'; ctx.beginPath(); ctx.arc(-8, 0, 8, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.ellipse(5, -2, 10, 8, 0.2, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#a93226'; ctx.beginPath(); ctx.arc(15, -4, 6, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#17202a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(18, -2); ctx.quadraticCurveTo(25, -2, 22, 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(18, -6); ctx.quadraticCurveTo(25, -6, 22, -10); ctx.stroke();
    ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.arc(16, -6, 2, 0, Math.PI*2); ctx.fill();
  }

  drawLogger(ctx: CanvasRenderingContext2D) {
      ctx.fillStyle = '#7f8c8d';
      ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#95a5a6'; ctx.lineWidth = 2; ctx.stroke();
      ctx.save();
      ctx.rotate(this.animFrame * 0.5);
      ctx.fillStyle = '#bdc3c7';
      for(let i=0; i<8; i++) {
          ctx.rotate(Math.PI/4);
          ctx.beginPath(); ctx.moveTo(15, -5); ctx.lineTo(25, 0); ctx.lineTo(15, 5); ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = 'red';
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI*2); ctx.fill();
  }

  drawTank(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#212f3d'; ctx.fillRect(-25, -20, 50, 40);
    ctx.strokeStyle = '#566573'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-25, -15); ctx.lineTo(25, -15); ctx.moveTo(-25, 15); ctx.lineTo(25, 15); ctx.stroke();
    ctx.fillStyle = '#17202a';
    for(let i=0; i<3; i++) { ctx.beginPath(); ctx.arc(-15 + i*15, -20, 4, 0, Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(-15 + i*15, 20, 4, 0, Math.PI*2); ctx.fill(); }
    ctx.fillStyle = '#7f8c8d'; ctx.beginPath(); ctx.moveTo(-20, -15); ctx.lineTo(10, -15); ctx.lineTo(20, 0); ctx.lineTo(10, 15); ctx.lineTo(-20, 15); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#34495e'; ctx.beginPath(); ctx.arc(-5, 0, 12, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#2c3e50'; ctx.fillRect(0, -3, 25, 6); ctx.fillStyle = '#17202a'; ctx.fillRect(22, -4, 4, 8);
    const blink = Math.floor(Date.now() / 1000) % 2 === 0; ctx.fillStyle = blink ? 'red' : '#922b21'; ctx.beginPath(); ctx.arc(-2, -5, 3, 0, Math.PI*2); ctx.fill();
  }

  drawDrone(ctx: CanvasRenderingContext2D) {
    const hover = Math.sin(this.animFrame * 0.15) * 4; ctx.translate(0, hover);
    const rotation = Date.now() / 50; ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
    const positions = [{x:-15, y:-15}, {x:15, y:-15}, {x:-15, y:15}, {x:15, y:15}];
    positions.forEach(p => { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(rotation); ctx.fillRect(-8, -2, 16, 4); ctx.fillRect(-2, -8, 4, 16); ctx.restore(); ctx.strokeStyle = '#566573'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(p.x, p.y); ctx.stroke(); });
    ctx.fillStyle = '#f1c40f'; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(0, -10); ctx.lineTo(10, 0); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#b7950b'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#e74c3c'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI*2); ctx.fill(); ctx.fillStyle = 'white'; ctx.beginPath(); ctx.arc(1, -1, 1.5, 0, Math.PI*2); ctx.fill();
  }

  drawSpitter(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = '#1e8449'; for(let i=0; i<5; i++) { const angle = (Math.PI*2 / 5) * i; ctx.beginPath(); ctx.ellipse(Math.cos(angle)*10, Math.sin(angle)*10, 12, 6, angle, 0, Math.PI*2); ctx.fill(); }
    ctx.strokeStyle = '#2ecc71'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(5, -10, 0, -20); ctx.stroke();
    const pulse = Math.sin(this.animFrame * 0.1) * 3;
    ctx.fillStyle = '#d35400'; ctx.beginPath(); ctx.moveTo(0, -15); ctx.bezierCurveTo(-15, -25 - pulse, -15, -45 - pulse, 0, -50 - pulse); ctx.bezierCurveTo(15, -45 - pulse, 15, -25 - pulse, 0, -15); ctx.fill();
    ctx.fillStyle = '#e67e22'; ctx.beginPath(); ctx.arc(0, -32 - pulse, 8 + pulse/2, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#a04000'; ctx.beginPath(); ctx.arc(-4, -35 - pulse, 2, 0, Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(4, -30 - pulse, 2, 0, Math.PI*2); ctx.fill();
  }

  drawBossTreant(ctx: CanvasRenderingContext2D) {
    const auraScale = 1 + Math.sin(this.animFrame * 0.05) * 0.1;
    const gradient = ctx.createRadialGradient(0, 0, 20, 0, 0, 60 * auraScale); gradient.addColorStop(0, 'rgba(142, 68, 173, 0.8)'); gradient.addColorStop(1, 'rgba(142, 68, 173, 0)');
    ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(0, 0, 60 * auraScale, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#4a235a'; ctx.beginPath(); for (let i = 0; i < 8; i++) { const angle = (Math.PI * 2 / 8) * i + (this.animFrame * 0.02); const r = 35 + (i % 2 === 0 ? 10 : -5); const x = Math.cos(angle) * r; const y = Math.sin(angle) * r; if(i===0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#17202a'; ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#ecf0f1'; ctx.beginPath(); ctx.moveTo(-10, -20); ctx.quadraticCurveTo(-20, -40, -5, -30); ctx.lineTo(-10, -20); ctx.fill(); ctx.beginPath(); ctx.moveTo(10, -20); ctx.quadraticCurveTo(20, -40, 5, -30); ctx.lineTo(10, -20); ctx.fill();
    ctx.fillStyle = '#e74c3c'; ctx.shadowBlur = 15; ctx.shadowColor = '#e74c3c'; ctx.beginPath(); ctx.ellipse(-8, -5, 4, 8, 0.2, 0, Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.ellipse(8, -5, 4, 8, -0.2, 0, Math.PI*2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = 'black'; ctx.beginPath(); ctx.moveTo(-5, 10); ctx.lineTo(5, 10); ctx.lineTo(0, 15); ctx.fill();
  }

  drawBossTank(ctx: CanvasRenderingContext2D) {
      // Big Iron Tank
      ctx.fillStyle = '#2c3e50';
      ctx.fillRect(-60, -40, 120, 80); // Chassis
      
      // Treads
      ctx.fillStyle = '#17202a';
      for(let i=0; i<6; i++) {
          ctx.beginPath(); ctx.arc(-50 + i*20, -45, 8, 0, Math.PI*2); ctx.fill();
          ctx.beginPath(); ctx.arc(-50 + i*20, 45, 8, 0, Math.PI*2); ctx.fill();
      }
      ctx.fillStyle = '#000';
      ctx.fillRect(-60, -50, 120, 10);
      ctx.fillRect(-60, 40, 120, 10);

      // Turret
      ctx.fillStyle = '#34495e';
      ctx.beginPath(); ctx.arc(-10, 0, 35, 0, Math.PI*2); ctx.fill();
      ctx.strokeStyle = '#566573'; ctx.lineWidth = 3; ctx.stroke();

      // Barrel
      ctx.fillStyle = '#212f3d';
      ctx.fillRect(0, -10, 70, 20);
      ctx.fillStyle = '#17202a';
      ctx.fillRect(65, -12, 10, 24);

      // Lights
      const blink = Math.floor(Date.now() / 500) % 2 === 0;
      ctx.fillStyle = blink ? '#e74c3c' : '#7b241c';
      ctx.beginPath(); ctx.arc(-50, -20, 5, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(-50, 20, 5, 0, Math.PI*2); ctx.fill();
  }

  drawBossDirector(ctx: CanvasRenderingContext2D) {
      // Mech Suit / Director
      const float = Math.sin(this.animFrame * 0.1) * 5;
      ctx.translate(0, float);

      // Shield Aura
      ctx.strokeStyle = `rgba(142, 68, 173, ${0.5 + Math.sin(Date.now()/200)*0.2})`;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI*2); ctx.stroke();

      // Legs/Thrusters
      ctx.fillStyle = '#7f8c8d';
      ctx.beginPath(); ctx.moveTo(-20, 20); ctx.lineTo(-30, 40); ctx.lineTo(-10, 40); ctx.fill();
      ctx.beginPath(); ctx.moveTo(20, 20); ctx.lineTo(30, 40); ctx.lineTo(10, 40); ctx.fill();

      // Body
      ctx.fillStyle = '#2c3e50';
      ctx.beginPath(); ctx.ellipse(0, 0, 30, 40, 0, 0, Math.PI*2); ctx.fill();
      
      // Core
      ctx.fillStyle = '#e74c3c';
      ctx.shadowColor = '#e74c3c'; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;

      // Arms
      ctx.fillStyle = '#34495e';
      ctx.fillRect(-45, -10, 20, 10);
      ctx.fillRect(25, -10, 20, 10);
      
      // Weapon mounts
      ctx.fillStyle = '#95a5a6';
      ctx.beginPath(); ctx.arc(-45, -5, 8, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(45, -5, 8, 0, Math.PI*2); ctx.fill();

      // Head
      ctx.fillStyle = '#17202a';
      ctx.fillRect(-10, -50, 20, 15);
      ctx.fillStyle = '#00ffff'; // Visor
      ctx.fillRect(-8, -48, 16, 5);
  }

  drawBossFrost(ctx: CanvasRenderingContext2D) {
      // Frozen Golem Boss
      const iceGlow = 0.5 + Math.sin(this.animFrame * 0.08) * 0.3;
      
      // Ice aura
      const gradient = ctx.createRadialGradient(0, 0, 30, 0, 0, 70);
      gradient.addColorStop(0, `rgba(93, 173, 226, ${iceGlow})`);
      gradient.addColorStop(1, 'rgba(93, 173, 226, 0)');
      ctx.fillStyle = gradient;
      ctx.beginPath(); ctx.arc(0, 0, 70, 0, Math.PI*2); ctx.fill();

      // Body - jagged ice
      ctx.fillStyle = '#ecf0f1';
      ctx.beginPath();
      for(let i = 0; i < 8; i++) {
          const angle = (Math.PI * 2 / 8) * i;
          const r = 40 + (i % 2 === 0 ? 15 : 0);
          const x = Math.cos(angle) * r;
          const y = Math.sin(angle) * r;
          if(i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fill();
      
      // Icy core
      ctx.fillStyle = '#5dade2';
      ctx.shadowBlur = 15; ctx.shadowColor = '#5dade2';
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;

      // Ice crystals
      ctx.fillStyle = '#bdc3c7';
      for(let i = 0; i < 6; i++) {
          const angle = (Math.PI * 2 / 6) * i + this.animFrame * 0.02;
          const x = Math.cos(angle) * 50;
          const y = Math.sin(angle) * 50;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle);
          ctx.beginPath();
          ctx.moveTo(0, -8); ctx.lineTo(3, 0); ctx.lineTo(0, 8);
          ctx.lineTo(-3, 0); ctx.closePath(); ctx.fill();
          ctx.restore();
      }

      // Eyes
      ctx.fillStyle = '#3498db';
      ctx.beginPath(); ctx.arc(-10, -5, 4, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(10, -5, 4, 0, Math.PI*2); ctx.fill();
  }

  drawBossLeviathan(ctx: CanvasRenderingContext2D) {
      // Deep Sea Monster
      const wave = Math.sin(this.animFrame * 0.12) * 8;
      
      // Water aura
      ctx.strokeStyle = `rgba(22, 160, 133, ${0.6 + Math.sin(Date.now()/300)*0.3})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 60, 0, Math.PI*2);
      ctx.stroke();

      // Tentacle-like appendages
      ctx.strokeStyle = '#117a65';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      for(let i = 0; i < 6; i++) {
          const angle = (Math.PI * 2 / 6) * i;
          const waveOffset = Math.sin(this.animFrame * 0.15 + i) * 15;
          ctx.beginPath();
          ctx.moveTo(Math.cos(angle) * 30, Math.sin(angle) * 30);
          ctx.quadraticCurveTo(
              Math.cos(angle) * 50 + waveOffset, 
              Math.sin(angle) * 50,
              Math.cos(angle) * 70 + waveOffset * 2, 
              Math.sin(angle) * 70
          );
          ctx.stroke();
      }

      // Main body
      ctx.fillStyle = '#16a085';
      ctx.beginPath();
      ctx.ellipse(0, 0, 45, 35, 0, 0, Math.PI*2);
      ctx.fill();

      // Scales/texture
      ctx.fillStyle = '#1abc9c';
      for(let i = 0; i < 5; i++) {
          for(let j = 0; j < 4; j++) {
              ctx.beginPath();
              ctx.arc(-30 + i*15, -20 + j*12, 5, 0, Math.PI*2);
              ctx.fill();
          }
      }

      // Core/eye
      ctx.fillStyle = '#f39c12';
      ctx.shadowBlur = 20; ctx.shadowColor = '#f39c12';
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;
      
      ctx.fillStyle = '#17202a';
      ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI*2); ctx.fill();
  }
}

export class GameEngine {
  player: Player | null = null;
  enemies: Enemy[] = [];
  projectiles: Projectile[] = [];
  particles: Particle[] = [];
  atmosphereParticles: AtmosphereParticle[] = [];
  floatingTexts: FloatingText[] = [];
  pickups: Pickup[] = [];
  interactiveObjects: InteractiveObject[] = [];
  hazards: Hazard[] = [];
  destructibles: Destructible[] = [];
  decals: Decal[] = [];
  
  stats: PlayerStats;
  state: GameState;
  
  cameraX: number = 0;
  cameraY: number = 0;
  
  mouseX: number = SCREEN_WIDTH / 2;
  mouseY: number = SCREEN_HEIGHT / 2;

  shakeTimer: number = 0;
  shakeIntensity: number = 0;
  
  dialogueTimer: number = 0; // Cooldown to prevent skipping dialogues
  stageClearTimer: number = 0; // Timer for the stage cleared screen
  stageStartTime: number = 0; // Track when stage started
  gameStartTime: number = 0; // Track when game started

  keys = {
      up: false, down: false, left: false, right: false
  };

  gamepadState = {
      active: false,
      axes: { lx: 0, ly: 0, rx: 0, ry: 0 },
      buttons: { attack: false, dash: false, block: false }
  };

  onStatsUpdate: (stats: PlayerStats) => void;
  onStateUpdate: (state: GameState) => void;
  availablePerks: Perk[] = [];

  constructor(onStatsUpdate: (stats: PlayerStats) => void, onStateUpdate: (state: GameState) => void) {
    this.stats = {
      heroClass: HeroClass.GUARDIAN,
      name: "Hero",
      level: 1,
      xp: 0,
      xpToNextLevel: 200,
      maxHealth: 100,
      currentHealth: 100,
      strength: 10,
      speed: 1,
      attackRangeMultiplier: 1,
      inventory: [],
      score: 0,
      currentQuest: getQuestsForStage(1)[0],
      questsCompleted: 0,
      bossWeakness: 0,
      appearance: { primaryColor: COLORS.PLAYER, secondaryColor: COLORS.ACCENT }, 
      stage: 1,
      equippedWeapon: null,
      currentDialogue: null,
      questTarget: null,
      stageCompletionTimes: [],
      totalPlayTime: 0,
      enemiesKilled: 0,
      damageDealt: 0,
      damageTaken: 0
    };
    this.state = GameState.MENU;
    this.onStatsUpdate = onStatsUpdate;
    this.onStateUpdate = onStateUpdate;
  }

  selectClass(heroClass: HeroClass, appearance: CharacterAppearance, playerName?: string) {
    const config = CLASS_CONFIG[heroClass];
    this.stats = {
        heroClass,
        name: playerName || "Hero",
        level: 1,
        xp: 0,
        xpToNextLevel: 200,
        maxHealth: config.maxHealth,
        currentHealth: config.maxHealth,
        strength: config.strength,
        speed: config.speed,
        attackRangeMultiplier: 1,
        inventory: [],
        score: 0,
        currentQuest: getQuestsForStage(1)[0],
        questsCompleted: 0,
        bossWeakness: 0,
        appearance,
        stage: 1,
        equippedWeapon: null,
        currentDialogue: null,
        questTarget: null,
        stageCompletionTimes: [],
        totalPlayTime: 0,
        enemiesKilled: 0,
        damageDealt: 0,
        damageTaken: 0
    };
    this.reset();
  }

  reset() {
    this.player = new Player(this.stats.heroClass, this.stats.appearance);
    
    this.player.speed = this.stats.speed;
    this.player.attackRange = this.player.config.attackRange * this.stats.attackRangeMultiplier;
    this.player.equippedWeapon = this.stats.equippedWeapon;

    this.enemies = [];
    this.projectiles = [];
    this.particles = [];
    this.atmosphereParticles = [];
    this.floatingTexts = [];
    this.pickups = [];
    this.interactiveObjects = [];
    this.hazards = [];
    this.destructibles = [];
    this.decals = []; // Reset decals
    
    if (this.stats.questsCompleted === 0 && this.stats.stage === 1) {
       this.stats.currentHealth = this.stats.maxHealth;
       this.gameStartTime = Date.now(); // Initialize game start time
       this.stageStartTime = Date.now(); // Initialize stage start time
    } else {
       this.stageStartTime = Date.now(); // Reset stage timer for new stages
    }
    
    const stageConfig = STORY_CAMPAIGN[Math.min(this.stats.stage - 1, STORY_CAMPAIGN.length - 1)];
    const questIndex = this.stats.questsCompleted % 1; // 1 quest per stage now
    this.stats.currentQuest = JSON.parse(JSON.stringify(stageConfig.quest));
    
    if (this.stats.stage === 1 && questIndex === 0 && this.stats.questsCompleted === 0) {
        this.stats.currentCutscene = stageConfig.intro;
    } else if (questIndex === 0) {
        this.stats.currentCutscene = stageConfig.intro;
    }

    this.shakeTimer = 0;
    
    for(let i=0; i<8; i++) {
        this.pickups.push(new Pickup(Math.random() * (WORLD_WIDTH-50) + 25, Math.random() * (WORLD_HEIGHT-50) + 25, 40));
    }
    
    for(let i=0; i<5; i++) {
        const type = Math.random() < 0.5 ? 'waste' : 'trap';
        this.interactiveObjects.push(new InteractiveObject(Math.random() * (WORLD_WIDTH-50) + 25, Math.random() * (WORLD_HEIGHT-50) + 25, type));
    }

    const biome = BIOMES[(this.stats.stage - 1) % BIOMES.length];
    for (let i = 0; i < 20; i++) {
        const type = Math.random() < 0.6 ? 'tree' : 'rock';
        let x = Math.random() * (WORLD_WIDTH - 100) + 50;
        let y = Math.random() * (WORLD_HEIGHT - 100) + 50;
        if (Math.abs(x - WORLD_WIDTH/2) < 150 && Math.abs(y - WORLD_HEIGHT/2) < 150) continue;
        this.destructibles.push(new Destructible(x, y, type, biome));
    }

    this.spawnEnemiesForQuest();
    this.spawnHazards();
    
    if (this.stats.currentCutscene) {
        this.setState(GameState.CUTSCENE);
    } else {
        this.setState(GameState.PLAYING);
    }
  }

  startNextQuest() {
      const stageQuests = getQuestsForStage(this.stats.stage);
      const questIndex = this.stats.questsCompleted % stageQuests.length;
      this.stats.currentQuest = JSON.parse(JSON.stringify(stageQuests[questIndex]));
      this.spawnEnemiesForQuest();
      this.onStatsUpdate({...this.stats});
  }

  triggerDialogue(dialogue: Dialogue) {
      this.stats.currentDialogue = dialogue;
      this.dialogueTimer = 30; // 0.5s cooldown before user can dismiss
      this.setState(GameState.DIALOGUE);
      this.onStatsUpdate({...this.stats});
  }

  advanceDialogue() {
      if (this.dialogueTimer > 0) return;

      if (this.stats.currentDialogue?.isEndGame) {
          this.stats.currentDialogue = null;
          this.startStageClear();
      } else {
          this.stats.currentDialogue = null;
          this.setState(GameState.PLAYING);
      }
  }

  startStageClear() {
      // Record stage completion time
      const stageTime = Math.floor((Date.now() - this.stageStartTime) / 1000);
      this.stats.stageCompletionTimes.push(stageTime);
      
      this.setState(GameState.STAGE_CLEARED);
      this.stageClearTimer = 180; // 3 seconds at 60fps
      this.onStatsUpdate({...this.stats});
  }

  advanceCutscene() {
      const stageConfig = STORY_CAMPAIGN[Math.min(this.stats.stage - 1, STORY_CAMPAIGN.length - 1)];
      if (this.stats.currentCutscene === stageConfig.intro) {
          this.stats.currentCutscene = undefined;
          this.setState(GameState.PLAYING);
      } else if (this.stats.currentCutscene === stageConfig.outro) {
          this.stats.currentCutscene = undefined;
          this.advanceStage();
      } else {
          this.stats.currentCutscene = undefined;
          this.setState(GameState.PLAYING);
      }
  }

  advanceStage() {
      // Check if game is complete after stage 5
      if (this.stats.stage >= 5) {
          this.setState(GameState.GAME_COMPLETED);
          // Calculate total time
          this.stats.totalPlayTime = Math.floor((Date.now() - this.gameStartTime) / 1000);
          this.onStatsUpdate({...this.stats});
          return;
      }
      
      this.stats.stage++;
      this.floatingTexts.push(new FloatingText(this.player!.x, this.player!.y - 50, `ENTERING STAGE ${this.stats.stage}`, '#fff'));
      this.reset();
      this.stageStartTime = Date.now(); // Reset stage timer
  }

  spawnHazards() {
      this.hazards = [];
      const biomeIndex = (this.stats.stage - 1) % BIOMES.length;
      if (biomeIndex === 0) {
          for(let i=0; i<5; i++) {
              this.hazards.push(new Hazard(Math.random() * (WORLD_WIDTH-100) + 50, Math.random() * (WORLD_HEIGHT-100) + 50, 'quicksand'));
          }
      } else if (biomeIndex === 1) {
           for(let i=0; i<8; i++) {
              this.hazards.push(new Hazard(Math.random() * (WORLD_WIDTH-100) + 50, Math.random() * (WORLD_HEIGHT-100) + 50, 'vent'));
          }
      } else if (biomeIndex === 2) {
          for(let i=0; i<5; i++) {
               this.hazards.push(new Hazard(Math.random() * (WORLD_WIDTH-100) + 50, Math.random() * (WORLD_HEIGHT-100) + 50, 'vent'));
          }
          for(let i=0; i<3; i++) {
              this.hazards.push(new Hazard(Math.random() * (WORLD_WIDTH-100) + 50, Math.random() * (WORLD_HEIGHT-100) + 50, 'quicksand'));
          }
      }
  }

  spawnEnemiesForQuest() {
      const q = this.stats.currentQuest;
      const amount = q.targetType === 'kill' ? 5 : 0;
      const safeZone = 400; 
      const spawnCenterX = this.player ? this.player.x : WORLD_WIDTH/2;
      const spawnCenterY = this.player ? this.player.y : WORLD_HEIGHT/2;

      for(let i=0; i<amount + 2; i++) {
          let type: any = 'invasive';
          if (q.id === 1) type = Math.random() < 0.3 ? 'spitter' : 'invasive';
          else if (q.id === 2) type = Math.random() < 0.4 ? 'drone' : 'logger';
          else if (q.id === 3) type = Math.random() < 0.5 ? 'tank' : 'drone';
          
          let x, y, dist;
          let attempts = 0;
          do {
              x = Math.random() * WORLD_WIDTH;
              y = Math.random() * WORLD_HEIGHT;
              dist = Math.sqrt(Math.pow(x - spawnCenterX, 2) + Math.pow(y - spawnCenterY, 2));
              attempts++;
          } while(dist < safeZone && attempts < 50);

          this.enemies.push(new Enemy(x, y, type, this.stats.level, this.stats.stage));
      }

      if (q.id === 3) {
          let bx, by, bDist;
          let attempts = 0;
          do {
              bx = Math.random() * WORLD_WIDTH;
              by = Math.random() * WORLD_HEIGHT;
              bDist = Math.sqrt(Math.pow(bx - spawnCenterX, 2) + Math.pow(by - spawnCenterY, 2));
              attempts++;
          } while (bDist < 600 && attempts < 100); 

          // Determine Boss Type based on biome (now 5 biomes)
          const biomeIndex = (this.stats.stage - 1) % 5;
          let bossType = 'boss_treant'; // Default
          if (biomeIndex === 1) bossType = 'boss_tank';
          else if (biomeIndex === 2) bossType = 'boss_director';
          else if (biomeIndex === 3) bossType = 'boss_frost';
          else if (biomeIndex === 4) bossType = 'boss_leviathan';

          const boss = new Enemy(bx, by, bossType, this.stats.level, this.stats.stage);
          // Boss weakness feature removed
          this.enemies.push(boss);
          
          const scriptId = Math.min(this.stats.stage, 5); // Cap at 5 for story scripts
          // @ts-ignore
          const script = STORY_SCRIPTS[scriptId];
          if (script) this.triggerDialogue(script.boss);
      }
  }

  setState(s: GameState) {
      this.state = s;
      this.onStateUpdate(s);
  }

  handleInput(key: string, pressed: boolean) {
      if (pressed && this.state === GameState.DIALOGUE && key === ' ') {
          this.advanceDialogue();
          return;
      }
      if (pressed) this.gamepadState.active = false;
      switch(key.toLowerCase()) {
          case 'w': case 'arrowup': this.keys.up = pressed; break;
          case 's': case 'arrowdown': this.keys.down = pressed; break;
          case 'a': case 'arrowleft': this.keys.left = pressed; break;
          case 'd': case 'arrowright': this.keys.right = pressed; break;
          case 'l': if (this.player) this.player.block(pressed); break;
      }
  }

  inputGamepad(axes: { lx: number, ly: number, rx: number, ry: number }, buttons: { attack: boolean, dash: boolean, block: boolean }) {
      const hasInput = Math.abs(axes.lx) > 0.25 || Math.abs(axes.ly) > 0.25 || 
                       Math.abs(axes.rx) > 0.25 || Math.abs(axes.ry) > 0.25 ||
                       buttons.attack || buttons.dash || buttons.block;
      if (hasInput) this.gamepadState.active = true;
      if (this.state === GameState.DIALOGUE && buttons.attack) { 
          this.advanceDialogue();
          return;
      }
      if (this.gamepadState.active) {
          this.gamepadState.axes = axes;
          this.gamepadState.buttons = buttons;
          if (buttons.attack) this.attack();
          if (buttons.dash) this.dash();
          if (this.player) this.player.block(buttons.block);
      }
  }

  updateMouse(x: number, y: number) {
      this.mouseX = x;
      this.mouseY = y;
      this.gamepadState.active = false;
  }
  
  triggerShake(intensity: number, duration: number) {
      this.shakeIntensity = intensity;
      this.shakeTimer = duration;
  }

  dash() { this.player?.dash(); }

  attack() {
      if (this.player?.attack()) {
          let damage = this.stats.strength;
          let range = this.player.config.attackRange;
          if (this.player.attackRange) range = this.player.attackRange; 
          if (this.stats.equippedWeapon) {
              damage += this.stats.equippedWeapon.damageBonus;
              range += this.stats.equippedWeapon.rangeBonus;
          }
          const isRanged = this.player.config.attackType === 'ranged' || (this.stats.equippedWeapon && this.stats.equippedWeapon.type === 'ranged');
          if (isRanged) {
              this.projectiles.push(new Projectile(
                  this.player.x + this.player.width/2,
                  this.player.y + this.player.height/2,
                  damage,
                  this.player.facingAngle,
                  false
              ));
          } else {
              this.handleMeleeAttack(damage, range);
          }
      }
  }

  handleMeleeAttack(damage: number, reach: number) {
      if (!this.player) return;
      const centerP = { x: this.player.x + this.player.width/2, y: this.player.y + this.player.height/2 };
      
      const checkHit = (target: Entity) => {
          const centerT = { x: target.x + target.width/2, y: target.y + target.height/2 };
          const dist = Math.sqrt(Math.pow(centerT.x - centerP.x, 2) + Math.pow(centerT.y - centerP.y, 2));
          if (dist < reach + target.width/2) {
              const angleTo = Math.atan2(centerT.y - centerP.y, centerT.x - centerP.x);
              let angleDiff = Math.abs(angleTo - this.player!.facingAngle);
              while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI;
              angleDiff = Math.abs(angleDiff);
              if (angleDiff < 1.5 || dist < 40) return true;
          }
          return false;
      };

      this.enemies.forEach(e => {
          if (checkHit(e)) this.damageEnemy(e, damage);
      });
      
      this.interactiveObjects.forEach(o => {
           if (checkHit(o)) this.damageObject(o, damage);
      });

      this.destructibles.forEach(d => {
          if (checkHit(d)) this.damageDestructible(d, damage);
      });
  }

  damageDestructible(d: Destructible, amount: number) {
      this.spawnParticles(d.x + d.width/2, d.y + d.height/2, d.type === 'tree' ? '#5d4037' : '#95a5a6', 3);
      if (d.takeDamage(amount)) {
          if (Math.random() < 0.2) {
              const type = Math.random() < 0.5 ? 'health' : 'weakness';
              this.pickups.push(new Pickup(d.x, d.y, 10, type));
          }
          this.spawnParticles(d.x + d.width/2, d.y + d.height/2, d.type === 'tree' ? '#27ae60' : '#7f8c8d', 8);
      }
  }
  
  damageObject(o: InteractiveObject, amount: number) {
      this.spawnParticles(o.x + o.width/2, o.y + o.height/2, '#ecf0f1', 6);
      if (o.takeDamage(amount)) {
          this.triggerShake(5, 10);
          this.floatingTexts.push(new FloatingText(o.x, o.y, "THREAT CLEARED", '#f1c40f'));
          this.pickups.push(new Pickup(o.x, o.y, 10, 'weakness'));
          this.spawnParticles(o.x + o.width/2, o.y + o.height/2, '#f1c40f', 15);
      }
  }

  damageEnemy(e: Enemy, amount: number) {
      this.spawnParticles(e.x + e.width/2, e.y + e.height/2, '#fff', 5);
      this.floatingTexts.push(new FloatingText(e.x, e.y, `-${amount}`, '#fff'));
      this.stats.damageDealt += amount; // Track damage dealt
      this.stats.score += Math.floor(amount); // Score from damage dealt
      if (e.takeDamage(amount)) {
          this.decals.push(new Decal(e.x + e.width/2, e.y + e.height/2, 'splatter', e.color, 40));
          this.triggerShake(3, 5);
          // Kill bonus: base 100pts, boss kills worth 500pts
          const killBonus = e.type.startsWith('boss') ? 500 : 100;
          this.stats.score += killBonus;
          this.stats.xp += 20 * this.stats.level;
          if (Math.random() < 0.08 || e.type.startsWith('boss')) { 
               const tier = Math.random();
               let rarity = 'common';
               if (tier > 0.9) rarity = 'legendary';
               else if (tier > 0.6) rarity = 'rare';
               const pool = WEAPONS.filter(w => w.rarity === rarity);
               if (pool.length > 0) {
                   const weapon = pool[Math.floor(Math.random() * pool.length)];
                   this.pickups.push(new Pickup(e.x, e.y, 0, 'weapon', weapon));
               }
          } else if (Math.random() < 0.5) { 
                this.pickups.push(new Pickup(e.x, e.y, 40, 'health'));
          }
          this.checkLevelUp();
          this.checkQuestProgress(e);
          this.spawnParticles(e.x + e.width/2, e.y + e.height/2, e.color, 12);
      }
  }

  checkQuestProgress(killedEnemy: Enemy) {
      const q = this.stats.currentQuest;
      if (q.completed) return;
      
      // Track total enemies killed
      this.stats.enemiesKilled++;
      
      let validKill = false;
      if (q.id === 1 && (killedEnemy.type === 'invasive' || killedEnemy.type === 'spitter')) validKill = true;
      else if (q.id === 2 && (killedEnemy.type === 'logger' || killedEnemy.type === 'drone')) validKill = true;
      else if (q.id === 3 && killedEnemy.type.startsWith('boss')) validKill = true;
      if (validKill) {
          q.currentAmount++;
          if (q.currentAmount >= q.targetAmount) {
              this.completeQuest();
          }
      }
  }

  completeQuest() {
      const q = this.stats.currentQuest;
      q.completed = true;
      this.stats.xp += q.rewardXp;
      this.stats.questsCompleted++;
      this.checkLevelUp();
      if (q.id === 3) {
          this.floatingTexts.push(new FloatingText(this.player!.x, this.player!.y - 50, "STAGE CLEARED!", COLORS.ACCENT));
          const scriptId = Math.min(this.stats.stage, 5); // Use appropriate script (1-5)
          // @ts-ignore
          const script = STORY_SCRIPTS[scriptId];
          if (script) {
              this.triggerDialogue({ ...script.end, isEndGame: true });
          } else {
              // Fallback if no script is present
              this.startStageClear();
          }
      } else {
          this.floatingTexts.push(new FloatingText(this.player!.x, this.player!.y - 50, "OBJECTIVE COMPLETE!", COLORS.ACCENT));
          setTimeout(() => {
              this.startNextQuest();
          }, 2000);
      }
  }

  checkLevelUp() {
      if (this.stats.xp >= this.stats.xpToNextLevel && this.stats.level < 12) {
          this.stats.xp -= this.stats.xpToNextLevel;
          this.stats.level++;
          this.stats.xpToNextLevel = Math.floor(this.stats.xpToNextLevel * 1.5);
          this.stats.maxHealth += 20;
          this.stats.strength += 5;
          this.stats.currentHealth = this.stats.maxHealth;
          this.floatingTexts.push(new FloatingText(this.player!.x, this.player!.y - 70, "LEVEL UP! STATS BOOST!", '#f1c40f'));
          this.triggerLevelUp();
      } else if (this.stats.level >= 12) {
          // At max level, convert XP to score
          if (this.stats.xp >= this.stats.xpToNextLevel) {
              this.stats.score += Math.floor(this.stats.xp / 10);
              this.stats.xp = 0;
          }
      }
  }

  triggerLevelUp() {
      this.availablePerks = ([...PERKS] as unknown as Perk[]).sort(() => 0.5 - Math.random()).slice(0, 3);
      this.setState(GameState.LEVEL_UP);
  }
  
  applyPerk(perkId: string) {
    const perk = PERKS.find(p => p.id === perkId);
    if (perk) {
        if (perkId === 'vitality') this.stats.maxHealth += 50;
        else if (perkId === 'strength') this.stats.strength += 15;
        else if (perkId === 'haste') {
            this.stats.speed *= 1.2;
            if (this.player) this.player.speed = this.stats.speed;
        }
        else if (perkId === 'heal') this.stats.currentHealth = this.stats.maxHealth;
        else if (perkId === 'cleave') {
            this.stats.attackRangeMultiplier *= 1.5;
            if (this.player) this.player.attackRange = this.player.config.attackRange * this.stats.attackRangeMultiplier;
        }
    }
    this.setState(GameState.PLAYING);
    this.checkLevelUp();
  }

  spawnParticles(x: number, y: number, color: string, count: number) {
      for(let i=0; i<count; i++) {
          const size = 3 + Math.random() * 4;
          const p = new Particle(x, y, size, color, 40);
          p.vx = (Math.random() - 0.5) * 6;
          p.vy = (Math.random() - 0.5) * 6;
          this.particles.push(p);
      }
  }
  
  spawnRisingParticles(x: number, y: number, color: string, count: number) {
      for(let i=0; i<count; i++) {
          const size = 2 + Math.random() * 3;
          const p = new Particle(x + (Math.random()-0.5)*40, y + (Math.random()-0.5)*40, size, color, 60);
          p.vx = (Math.random() - 0.5) * 1;
          p.vy = -1 - Math.random() * 2; 
          this.particles.push(p);
      }
  }

  updateAtmosphere() {
      const type = (this.stats.stage - 1) % 3 === 0 ? 'leaf' : (this.stats.stage - 1) % 3 === 1 ? 'ember' : 'spore';
      if (Math.random() < 0.3) {
          const x = this.cameraX + Math.random() * SCREEN_WIDTH;
          const y = this.cameraY - 10; 
          this.atmosphereParticles.push(new AtmosphereParticle(x, y, type));
      }
      this.atmosphereParticles.forEach(p => p.update());
      this.atmosphereParticles = this.atmosphereParticles.filter(p => p.alpha > 0);
  }

  update() {
      if (this.dialogueTimer > 0) this.dialogueTimer--;

      if (this.state === GameState.DIALOGUE) {
          this.onStatsUpdate({...this.stats});
          return;
      }

      if (this.state === GameState.STAGE_CLEARED) {
          this.stageClearTimer--;
          if (this.stageClearTimer <= 0) {
              const stageConfig = STORY_CAMPAIGN[Math.min(this.stats.stage - 1, STORY_CAMPAIGN.length - 1)];
              if (stageConfig.outro) {
                  this.stats.currentCutscene = stageConfig.outro;
                  this.setState(GameState.CUTSCENE);
              } else {
                  this.advanceStage();
              }
          }
          this.onStatsUpdate({...this.stats});
          return;
      }
      
      if (this.state !== GameState.PLAYING || !this.player) return;
      
      if (this.player.x !== this.player.x) this.player.x = 0;
      if (this.player.y !== this.player.y) this.player.y = 0;

      if (this.shakeTimer > 0) this.shakeTimer--;
      this.hazards.forEach(h => h.update());
      this.updateAtmosphere();
      
      this.decals.forEach(d => {
          d.life--;
      });
      this.decals = this.decals.filter(d => d.life > 0);

      if (this.player.vx !== 0 || this.player.vy !== 0) {
          if (this.player.footprintTimer > 15) {
              this.decals.push(new Decal(this.player.x + 20, this.player.y + 35, 'footprint', 'rgba(0,0,0,0.3)', 10));
              this.player.footprintTimer = 0;
          }
      }

      let minDist = Infinity;
      let target = null;
      const boss = this.enemies.find(e => e.type.startsWith('boss'));
      if (boss) {
          target = { x: boss.x + boss.width/2, y: boss.y + boss.height/2 };
      } else {
          const q = this.stats.currentQuest;
          const relevantEnemies = this.enemies.filter(e => {
              if (q.id === 1 && (e.type === 'invasive' || e.type === 'spitter')) return true;
              if (q.id === 2 && (e.type === 'logger' || e.type === 'drone')) return true;
              return false;
          });
          for (const e of relevantEnemies) {
              const d = Math.sqrt(Math.pow(e.x - this.player.x, 2) + Math.pow(e.y - this.player.y, 2));
              if (d < minDist) {
                  minDist = d;
                  target = { x: e.x + e.width/2, y: e.y + e.height/2 };
              }
          }
      }
      this.stats.questTarget = target;

      let dx = 0; let dy = 0;
      if (this.gamepadState.active) {
          if (Math.abs(this.gamepadState.axes.lx) > 0.1 || Math.abs(this.gamepadState.axes.ly) > 0.1) {
             dx = this.gamepadState.axes.lx;
             dy = this.gamepadState.axes.ly;
          }
          if (Math.abs(this.gamepadState.axes.rx) > 0.1 || Math.abs(this.gamepadState.axes.ry) > 0.1) {
             this.player.facingAngle = Math.atan2(this.gamepadState.axes.ry, this.gamepadState.axes.rx);
          }
      } else {
          if (this.keys.up) dy -= 1;
          if (this.keys.down) dy += 1;
          if (this.keys.left) dx -= 1;
          if (this.keys.right) dx += 1;
          const worldMouseX = this.mouseX + this.cameraX;
          const worldMouseY = this.mouseY + this.cameraY;
          const playerCenterX = this.player.x + this.player.width/2;
          const playerCenterY = this.player.y + this.player.height/2;
          this.player.facingAngle = Math.atan2(worldMouseY - playerCenterY, worldMouseX - playerCenterX);
      }

      this.player.move(dx, dy);
      
      this.destructibles.forEach(d => {
          if (rectIntersect(this.player!.getRect(), d.getRect())) {
               const overlapX = (this.player!.width/2 + d.width/2) - Math.abs((this.player!.x + this.player!.width/2) - (d.x + d.width/2));
               const overlapY = (this.player!.height/2 + d.height/2) - Math.abs((this.player!.y + this.player!.height/2) - (d.y + d.height/2));
               if (overlapX < overlapY) {
                   if (this.player!.x < d.x) this.player!.x -= overlapX;
                   else this.player!.x += overlapX;
               } else {
                   if (this.player!.y < d.y) this.player!.y -= overlapY;
                   else this.player!.y += overlapY;
               }
          }
      });
      
      this.hazards.forEach(h => {
          if (rectIntersect(this.player!.getRect(), h.getHazardRect())) {
              if (h.type === 'quicksand') {
                  this.player!.vx *= 0.4;
                  this.player!.vy *= 0.4;
              } else if (h.type === 'vent' && h.active) {
                  const dmg = this.player!.takeDamage(5); 
                  if (dmg > 0) {
                      this.triggerShake(5, 5);
                      this.stats.currentHealth -= dmg;
                      this.stats.damageTaken += dmg; // Track damage taken
                      this.spawnParticles(this.player!.x, this.player!.y, '#2ecc71', 2);
                      if (this.stats.currentHealth <= 0) this.setState(GameState.GAME_OVER);
                  }
              }
          }
      });

      this.player.update();

      const targetCamX = this.player.x - SCREEN_WIDTH / 2;
      const targetCamY = this.player.y - SCREEN_HEIGHT / 2;
      this.cameraX += (targetCamX - this.cameraX) * 0.1;
      this.cameraY += (targetCamY - this.cameraY) * 0.1;
      this.cameraX = Math.max(0, Math.min(this.cameraX, WORLD_WIDTH - SCREEN_WIDTH));
      this.cameraY = Math.max(0, Math.min(this.cameraY, WORLD_HEIGHT - SCREEN_HEIGHT));

      this.enemies.forEach(e => {
          e.updateAI(this.player!, this);
          this.hazards.forEach(h => {
              if (rectIntersect(e.getRect(), h.getHazardRect())) {
                  if (h.type === 'quicksand') {
                      e.vx *= 0.4;
                      e.vy *= 0.4;
                  } else if (h.type === 'vent' && h.active) {
                      if (Math.random() < 0.1) e.takeDamage(2);
                  }
              }
          });

          if (rectIntersect(this.player!.getRect(), e.getRect())) {
              const dmg = this.player!.takeDamage(e.damage);
              if (dmg > 0) {
                  this.triggerShake(8, 10);
                  this.stats.currentHealth -= dmg;
                  this.stats.damageTaken += dmg; // Track damage taken
                  this.spawnParticles(this.player!.x, this.player!.y, COLORS.DAMAGE, 5);
                  this.floatingTexts.push(new FloatingText(this.player!.x, this.player!.y, `-${dmg}`, COLORS.DAMAGE));
                  if (this.stats.currentHealth <= 0) this.setState(GameState.GAME_OVER);
              } else if (this.player!.isBlocking) {
                  this.spawnParticles(this.player!.x + this.player!.width/2, this.player!.y + this.player!.height/2, COLORS.SHIELD, 3);
                  this.floatingTexts.push(new FloatingText(this.player!.x, this.player!.y, "BLOCKED", COLORS.SHIELD));
              }
          }
      });

      this.projectiles.forEach(p => {
          p.update();
          if (p.isEnemy) {
              if (rectIntersect(p.getRect(), this.player!.getRect())) {
                  p.markedForDeletion = true;
                  const dmg = this.player!.takeDamage(p.damage);
                  if (dmg > 0) {
                      this.triggerShake(5, 5);
                      this.stats.currentHealth -= dmg;
                      this.stats.damageTaken += dmg; // Track damage taken
                      this.spawnParticles(this.player!.x, this.player!.y, COLORS.DAMAGE, 5);
                      this.floatingTexts.push(new FloatingText(this.player!.x, this.player!.y, `-${dmg.toFixed(0)}`, COLORS.DAMAGE));
                      if (this.stats.currentHealth <= 0) this.setState(GameState.GAME_OVER);
                  } else {
                      this.spawnParticles(this.player!.x, this.player!.y, COLORS.SHIELD, 3);
                  }
              }
          } else {
              this.enemies.forEach(e => {
                  if (rectIntersect(p.getRect(), e.getRect())) {
                      p.markedForDeletion = true;
                      this.damageEnemy(e, p.damage);
                  }
              });
              this.interactiveObjects.forEach(o => {
                  if (rectIntersect(p.getRect(), o.getRect())) {
                      p.markedForDeletion = true;
                      this.damageObject(o, p.damage);
                  }
              });
              this.destructibles.forEach(d => {
                  if (rectIntersect(p.getRect(), d.getRect())) {
                      p.markedForDeletion = true;
                      this.damageDestructible(d, p.damage);
                  }
              });
          }
      });

      if (this.player) {
        this.pickups.forEach(p => {
            if (rectIntersect(this.player!.getRect(), p.getRect())) {
                p.markedForDeletion = true;
                if (p.type === 'health') {
                    if (this.stats.currentHealth < this.stats.maxHealth) {
                        const heal = Math.min(p.value, this.stats.maxHealth - this.stats.currentHealth);
                        this.stats.currentHealth += heal;
                        this.floatingTexts.push(new FloatingText(this.player!.x, this.player!.y - 20, `+${Math.floor(heal)}`, COLORS.HEAL));
                        this.spawnRisingParticles(this.player!.x + 20, this.player!.y + 20, COLORS.HEAL, 8);
                    }
                } else if (p.type === 'weakness') {
                    this.stats.bossWeakness = Math.min(100, this.stats.bossWeakness + 10);
                    this.floatingTexts.push(new FloatingText(this.player!.x, this.player!.y - 20, "ANALYZED!", '#8e44ad'));
                    this.spawnRisingParticles(this.player!.x + 20, this.player!.y + 20, '#00ffff', 12);
                } else if (p.type === 'weapon' && p.weapon) {
                    this.stats.equippedWeapon = p.weapon;
                    this.player!.equippedWeapon = p.weapon;
                    this.floatingTexts.push(new FloatingText(this.player!.x, this.player!.y - 40, `EQUIPPED: ${p.weapon.name}`, p.weapon.color));
                    this.spawnRisingParticles(this.player!.x + 20, this.player!.y + 20, p.weapon.color, 20);
                }
            }
        });
        this.pickups = this.pickups.filter(p => !p.markedForDeletion);
      }

      this.particles.forEach(p => p.update());
      this.floatingTexts.forEach(t => t.update());
      this.enemies = this.enemies.filter(e => !e.markedForDeletion);
      this.projectiles = this.projectiles.filter(p => !p.markedForDeletion);
      this.particles = this.particles.filter(p => !p.markedForDeletion);
      this.floatingTexts = this.floatingTexts.filter(t => !t.markedForDeletion);
      this.interactiveObjects = this.interactiveObjects.filter(o => !o.markedForDeletion);
      this.destructibles = this.destructibles.filter(d => !d.markedForDeletion);

      if (Math.random() < 0.01 && this.enemies.length < 8) {
          const types: any[] = ['invasive', 'logger', 'spitter', 'drone', 'tank'];
          const type = types[Math.floor(Math.random() * types.length)];
          let x, y, dist;
          const spawnCenterX = this.player ? this.player.x : WORLD_WIDTH/2;
          const spawnCenterY = this.player ? this.player.y : WORLD_HEIGHT/2;
          do {
              x = Math.random() * WORLD_WIDTH;
              y = Math.random() * WORLD_HEIGHT;
              dist = Math.sqrt(Math.pow(x - spawnCenterX, 2) + Math.pow(y - spawnCenterY, 2));
          } while(dist < 400);
          this.enemies.push(new Enemy(x, y, type, this.stats.level, this.stats.stage));
      }
      
      if (this.interactiveObjects.length < 3 && Math.random() < 0.005) {
           const type = Math.random() < 0.5 ? 'waste' : 'trap';
           this.interactiveObjects.push(new InteractiveObject(Math.random() * (WORLD_WIDTH-50) + 25, Math.random() * (WORLD_HEIGHT-50) + 25, type));
      }

      this.onStatsUpdate({...this.stats});
  }

  draw(ctx: CanvasRenderingContext2D) {
      // Background (Biome based)
      const biomeIndex = (this.stats.stage - 1) % BIOMES.length;
      const biome = BIOMES[biomeIndex];
      const now = Date.now();

      ctx.fillStyle = biome.groundDark; 
      ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);

      ctx.save();
      
      if (this.shakeTimer > 0) {
          const shakeX = (Math.random() - 0.5) * this.shakeIntensity;
          const shakeY = (Math.random() - 0.5) * this.shakeIntensity;
          ctx.translate(shakeX, shakeY);
      }
      
      const tileSize = 100;
      const startCol = Math.floor(this.cameraX / tileSize);
      const endCol = startCol + (SCREEN_WIDTH / tileSize) + 1;
      const startRow = Math.floor(this.cameraY / tileSize);
      const endRow = startRow + (SCREEN_HEIGHT / tileSize) + 1;

      for (let c = startCol; c <= endCol; c++) {
          for (let r = startRow; r <= endRow; r++) {
              const rand = seededRandom(c, r);
              const tx = c * tileSize - this.cameraX;
              const ty = r * tileSize - this.cameraY;

              if (rand < 0.15) {
                  // Water/Liquid with shimmer
                  ctx.fillStyle = biome.water;
                  ctx.fillRect(tx, ty, tileSize, tileSize);
                  
                  // Animated Waves
                  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
                  ctx.lineWidth = 2;
                  ctx.beginPath();
                  for(let i=0; i<3; i++) {
                      const offset = (now / 1000) + i + rand*10;
                      const yOffset = Math.sin(offset) * 5;
                      ctx.moveTo(tx + 10, ty + 20 + i*25 + yOffset);
                      ctx.quadraticCurveTo(tx + 50, ty + 10 + i*25 + yOffset, tx + 90, ty + 20 + i*25 + yOffset);
                  }
                  ctx.stroke();

                  if (biomeIndex === 1) { // Wasteland Lava Bubbles
                      if (Math.sin(now / 500 + rand * 10) > 0.5) {
                          ctx.fillStyle = '#f1c40f';
                          ctx.beginPath(); ctx.arc(tx + 50 + (rand*20), ty + 50 + (rand*20), 5, 0, Math.PI*2); ctx.fill();
                      }
                  } else if (biomeIndex === 2) { // Toxic Bubbles
                       ctx.fillStyle = 'rgba(0,0,0,0.3)';
                       ctx.beginPath(); ctx.ellipse(tx+50, ty+50, 30, 15, 0, 0, Math.PI*2); ctx.fill();
                       if (Math.sin(now / 800 + rand * 20) > 0.7) {
                          ctx.fillStyle = '#d7bde2';
                          ctx.beginPath(); ctx.arc(tx + 30 + rand*40, ty + 30 + rand*40, 6, 0, Math.PI*2); ctx.fill();
                       }
                  }

              } else if (rand < 0.4) {
                  // Standard Ground
                  ctx.fillStyle = biome.ground;
                  ctx.fillRect(tx, ty, tileSize, tileSize);
                  
                  // Ground Texture details
                  if (biomeIndex === 0) { // Grass Tufts
                      ctx.strokeStyle = '#1e8449';
                      ctx.lineWidth = 2;
                      ctx.beginPath();
                      ctx.moveTo(tx + 20 + rand*60, ty + 20 + rand*60);
                      ctx.lineTo(tx + 25 + rand*60, ty + 10 + rand*60);
                      ctx.lineTo(tx + 30 + rand*60, ty + 20 + rand*60);
                      ctx.stroke();
                  }
                  else if (biomeIndex === 1) { // Craters
                      ctx.fillStyle = 'rgba(0,0,0,0.2)';
                      ctx.beginPath();
                      ctx.arc(tx + 30 + rand*40, ty + 30 + rand*40, 10 + rand*15, 0, Math.PI*2);
                      ctx.fill();
                  } else if (biomeIndex === 2) { // Metal pipes
                      ctx.strokeStyle = '#7f8c8d';
                      ctx.lineWidth = 4;
                      ctx.beginPath();
                      // Random pipe configuration
                      if (rand < 0.2) { ctx.moveTo(tx, ty+50); ctx.lineTo(tx+100, ty+50); } // H
                      else if (rand < 0.3) { ctx.moveTo(tx+50, ty); ctx.lineTo(tx+50, ty+100); } // V
                      else if (rand < 0.35) { ctx.moveTo(tx+50, ty); ctx.lineTo(tx+50, ty+50); ctx.lineTo(tx+100, ty+50); } // Corner
                      ctx.stroke();
                      ctx.lineWidth = 2;
                      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; // Panel lines
                      ctx.strokeRect(tx + 10, ty + 10, tileSize - 20, tileSize - 20);
                  }

              } else {
                  // Dark Ground
                  ctx.fillStyle = biome.groundDark;
                  ctx.fillRect(tx, ty, tileSize, tileSize);
                  
                  // Decor
                  if (rand > 0.7) { // More decor
                      if (biomeIndex === 0) {
                          // Forest: Bushes
                          ctx.fillStyle = biome.decor;
                          const sway = Math.sin(now/1000 + rand * 10) * 2;
                          ctx.beginPath(); ctx.arc(tx + 50 + sway, ty + 50, 12, 0, Math.PI*2); ctx.fill();
                          ctx.fillStyle = 'rgba(0,0,0,0.2)';
                          ctx.beginPath(); ctx.arc(tx + 50 + sway, ty + 55, 10, 0, Math.PI*2); ctx.fill();
                      } else if (biomeIndex === 1) {
                          // Wasteland: Small Fire
                          const flicker = (Math.sin(now / 100 + rand*10) + 1) * 3;
                          ctx.fillStyle = '#e74c3c';
                          ctx.beginPath();
                          ctx.moveTo(tx + 35, ty + 60);
                          ctx.lineTo(tx + 50, ty + 30 - flicker);
                          ctx.lineTo(tx + 65, ty + 60);
                          ctx.fill();
                          ctx.fillStyle = '#f1c40f';
                          ctx.beginPath();
                          ctx.moveTo(tx + 42, ty + 60);
                          ctx.lineTo(tx + 50, ty + 40 - flicker/2);
                          ctx.lineTo(tx + 58, ty + 60);
                          ctx.fill();
                      } else if (biomeIndex === 2) {
                          // Refinery: Sludge Puddle
                          ctx.fillStyle = '#8e44ad';
                          ctx.beginPath();
                          ctx.ellipse(tx + 50, ty + 50, 25, 15, rand, 0, Math.PI*2);
                          ctx.fill();
                          ctx.fillStyle = 'rgba(255,255,255,0.1)';
                          ctx.beginPath();
                          ctx.ellipse(tx + 50, ty + 48, 15, 5, rand, 0, Math.PI*2);
                          ctx.fill();
                      }
                  }
              }
          }
      }

      this.decals.forEach(d => d.draw(ctx, this.cameraX, this.cameraY));

      ctx.strokeStyle = '#c0392b';
      ctx.lineWidth = 5;
      ctx.strokeRect(0 - this.cameraX, 0 - this.cameraY, WORLD_WIDTH, WORLD_HEIGHT);

      this.hazards.forEach(h => h.draw(ctx, this.cameraX, this.cameraY));
      this.destructibles.forEach(d => d.draw(ctx, this.cameraX, this.cameraY));
      this.interactiveObjects.forEach(o => o.draw(ctx, this.cameraX, this.cameraY));
      this.pickups.forEach(p => p.draw(ctx, this.cameraX, this.cameraY));
      this.particles.forEach(p => p.draw(ctx, this.cameraX, this.cameraY));
      this.enemies.forEach(e => e.draw(ctx, this.cameraX, this.cameraY));
      this.projectiles.forEach(p => p.draw(ctx, this.cameraX, this.cameraY));
      if (this.player) this.player.draw(ctx, this.cameraX, this.cameraY);
      this.floatingTexts.forEach(t => t.draw(ctx, this.cameraX, this.cameraY));
      this.atmosphereParticles.forEach(p => p.draw(ctx));

      ctx.restore();

      // Post-Processing / HUD Overlay layers
      // Vignette
      const gradient = ctx.createRadialGradient(
          SCREEN_WIDTH/2, SCREEN_HEIGHT/2, SCREEN_HEIGHT/2.5, 
          SCREEN_WIDTH/2, SCREEN_HEIGHT/2, SCREEN_HEIGHT
      );
      gradient.addColorStop(0, 'rgba(0,0,0,0)');
      gradient.addColorStop(1, 'rgba(0,0,0,0.6)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0,0, SCREEN_WIDTH, SCREEN_HEIGHT);

      // Biome Color Grading
      ctx.globalCompositeOperation = 'overlay';
      if (biomeIndex === 0) ctx.fillStyle = 'rgba(0, 255, 0, 0.1)'; // Forest Green
      else if (biomeIndex === 1) ctx.fillStyle = 'rgba(255, 100, 0, 0.15)'; // Wasteland Orange
      else ctx.fillStyle = 'rgba(0, 100, 255, 0.1)'; // Refinery Blue
      ctx.fillRect(0,0, SCREEN_WIDTH, SCREEN_HEIGHT);
      ctx.globalCompositeOperation = 'source-over';
  }
}
