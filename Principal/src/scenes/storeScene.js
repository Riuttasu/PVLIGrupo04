import Skill from '../gameObjects/RPG/Skill.js';
import pausableScene from './pausableScene.js';

/**Esto va a ser la escena de la tienda / mejoras
 * y tendra los siguientes elementos:
 * - las estadisticas del jugador (aura, energia, cuanto tiene de cada tipo (gestion, programacion, diseño))
 * - los botones de cada habilidad que además se distinguiran por:
 *   no comprado, comprado pero se puede mejorar y ya mejorado al maximo.
 * Estos botones se van a diferenciar por cuantos enemigo ataca en una ronda (1, 2 o 3)
 * 
 * Ademas, al hacer click en el boton de la habilidad se va a mostrar un panel con la descripcion de la habilidad, 
 * y al hacer click de nuevo consigues la habilidad si tienes suficiente dinero, 
 * o se te dice que no tienes suficiente dinero.
 */
const TYPE_STYLES = {
    Programming: { color: 0xe7d63c, hex: '#e7d63c', shape: 'circle', label: 'Prog.' },
    Design:      { color: 0xe74c3c, hex: '#e74c3c', shape: 'triangle', label: 'Desi.' },
    Management:  { color: 0x2ecc71, hex: '#2ecc71', shape: 'square', label: 'Mang.' }
};

const HABILITY_STATUSES = {
    NotPurchased: { color: 0x6d6a6a, hex: '#6d6a6a', label: 'NotPurchased' },   // no comprado
    Purchased:    { color: 0x0ff138, hex: '#0ff138', label: 'Purchased' },       // comprado pero no maxeado
    MaxedOut:     { color: 0x8234db, hex: '#8234db', label: 'Maxed Out' }        // maxeado
};

export default class StoreScene extends pausableScene {
    constructor() {
        super({ key: 'StoreScene' });
    }
    init() {
        this.playerData = this.registry.get('playerData');
    }
    create(){
        this.sound.play('shopMusic', { loop: true });
        super.create(); // Create de pausableScene para poder pausar
        // varialbles

        //Efectos de sonido
       
       


        //jugador actual (esto esta en el json de characterData)
        this.characters = this.registry.get('characterData');
        this.currentProf = this.characters[this.playerData.characterID ];

        //la energia de cada tipo:
        this.managementPoints =this.playerData.managementPoints;
        this.designPoints = this.playerData.designPoints;
        this.programmingPoints = this.playerData.programmingPoints;

        //habilidades existentes en el JSON
        const skills = this.cache.json.get('skillsData').map(data => new Skill(data));
        //lista de habilidades que tiene el jugador
        this.skillsList = [];
        for (let i = 0; i < this.currentProf.skillsAble.length; i++) {
            this.skillsList.push(skills[this.currentProf.skillsAble[i]]);
        } 
        

        //energia que tiene actualmente el jugador
        this.maxEnergy = this.playerData.maxHealth; //Energía máxima
        this.currentEnergy = this.playerData.maxHealth;
        this.displayedEnergy = this.currentEnergy; // Para la animación de la barra

        //metodos
        this.Marcos();
        this.TeacherPanel();
        this.MejorasPanel();
        this.drawOnlyHealthBar();

        this.salir = this.add.rectangle (975, 75, 150, 30,0x00120f).setOrigin(0.5).
        setStrokeStyle(2, 0xffffff);
        this.salirText = this.add.text(975, 75, "Ir al combate", {
            font: 'bold 18px Arial',        
            color: '#ffffff',
        }).setOrigin(0.5);
        this.salir.setInteractive();

        this.salir.on('pointerover', ()=> {
            this.salir.setFillStyle(0x0d4239)});
        this.salir.on('pointerout', ()=> {
            this.salir.setFillStyle(0x00120f)});
        this.salir.on('pointerdown', ()=> {
            this.sound.stopAll();
            this.registry.set('playerData', this.playerData)
           this.scene.start('RPGScene');});

        //Chetos(Qué rico)
        this.input.keyboard.on('keydown-SIX', () => {
            this.programmingPoints += 10;
            this.programmingText.setText(`Programación: ${this.programmingPoints}`);
        });
        this.input.keyboard.on('keydown-SEVEN', () => {
            this.designPoints += 10;
            this.designText.setText(`Diseño: ${this.designPoints}`);
        })
        this.input.keyboard.on('keydown-EIGHT', () => {
            this.managementPoints += 10;
            this.managementText.setText(`Gestión: ${this.managementPoints}`);
        })

    }
    //metodo que crea el panel de la tienda
    //contiene: estadisticas del jugador: diseño, programacion, gestion 
    TeacherPanel(){
        //foto de profesor, nombre del profesor, y estilo del profesor (color)
        this.profPhotoContainer = this.add.container(100, 100);
        const profCard = this.add.rectangle(0, 0, 140, 170, 0xdfe6e9);
        profCard.setStrokeStyle(5, TYPE_STYLES[this.currentProf.style].color);

        const profSprite = this.add.image(0, -15, this.currentProf.sprite).setDisplaySize(110, 130);
        const profName = this.add.text(0, 70, `Prof. ${this.currentProf.name}`, {
            font: 'bold 18px Arial',        
            color: '#2c3e50'
        }).setOrigin(0.5);
        this.profPhotoContainer.add([profCard, profSprite, profName]);

        //TODO: poner los simbolos al lado
        // Los puntos que tiene de cada tipo
        this.profStadisticsContainer = this.add.container(300, 50)
        this.managementText = this.add.text(0, 0, `Gestión: ${this.managementPoints}`, {
            font: 'bold 18px Arial',        
            color: TYPE_STYLES['Management'].hex
        }).setOrigin(0.5);

        this.designText = this.add.text(0, 50, `Diseño: ${this.designPoints}`, {
            font: 'bold 18px Arial',        
            color: TYPE_STYLES['Design'].hex
        }).setOrigin(0.5);

        this.programmingText = this.add.text(0, 100, `Programación: ${this.programmingPoints}`, {
            font: 'bold 18px Arial',        
            color: TYPE_STYLES['Programming'].hex
        }).setOrigin(0.5);
        this.profStadisticsContainer.add([this.managementText, this.designText, this.programmingText]);

        // este es el boton para mejorar la energia 
        //forma que va a terner el boton
        this.managementContainer = this.add.container(780, 90);
        let managementButton = this.add.circle(  0, 0, 20, 0x00120f).setStrokeStyle(2, 0x2ecc71)
        let managementButtonText = this.add.text(  0, 0, "+", {
            font: 'bold 25px Arial',
            color: '#2ecc71'
        }).setOrigin(0.5);

        managementButton.setInteractive(); 
        managementButton.on('pointerdown', () =>{ this.upgradeManagement(); })
        this.managementContainer.add([managementButton, managementButtonText])

    }

    upgradeManagement()
    {
    
        let cost = 20;
        if(this.managementPoints < cost)
        {
            return; 
        }

    
        this.managementPoints -= cost; 
        this.playerData.managementPoints = this.managementPoints
    // aumentamos el aura
        this.maxEnergy += 45; 
        this.currentEnergy += 45; 
        this.displayedEnergy += 45; 
        this.playerData.maxHealth += 45;


        //Reproducimos sonido de compra
        this.sound.play('getskill', {
        volume: 0.5}); 

        this.managementText.setText(`Gestión: ${this.managementPoints}`); 

        this.energyGraphics.clear(); 
        this.drawOnlyHealthBar(); 
    }

    drawOnlyHealthBar(){
        // Borramos la energía
        this.energyGraphics = this.add.graphics(); //Objeto vacío donde describiremos la forma de la barra
        const g = this.energyGraphics;
        g.clear(); 
        // Preparamos una nueva
        const bx = 475, by = 50, bw = 260, bh = 80; //posiciones y tamaño de la barra
        const pct = Phaser.Math.Clamp(this.displayedEnergy / this.maxEnergy, 0, 1); // nos aseguramos que la energía no se desborde

        // Fondo blanco Relleno naranja
        g.fillStyle(0xffffff, 1);
        g.fillRect(bx, by, bw, bh);
        // Relleno naranja
        g.fillStyle(0xf39c12, 0.85);
        g.fillRect(bx + 3, by + 3, (bw - 6) * pct, bh - 6);
        // Borde de la batería
        g.lineStyle(3, 0xe67e22, 1);
        g.strokeRect(bx, by, bw, bh);

        // Lineas diagonales como en el GDD a lo celdas de batería
        g.lineStyle(2, 0xe67e22, 0.5);
        for (let sx = bx + 15; sx < bx + bw - 10; sx += 18) {
            g.lineBetween(sx, by + bh - 4, sx + 10, by + 4);
        }
        // La punta, la guinda :D
        g.lineStyle(3, 0xe67e22, 1)
        g.strokeRect(bx + bw, by + 15, 12, 50);

        // Actualizamos el texto de energía
        this.energyText = this.add.text(600, 85, '', {
            font: 'bold 16px Arial',
            color: '#2c3e50'
        }).setOrigin(0.5);
        this.energyText.setText(`Energía: ${this.currentEnergy}/${this.maxEnergy}`);

        // texto que dice cuanto cuesta mejorar la energia
        this.add.text(bx, by + bh + 15, `20 puntos de gestión --> +45 puntos de energía`, {
            font: 'bold 11px Arial',        
            color: TYPE_STYLES['Programming'].hex
        }).setOrigin(0, 0.5);
    }

    //metodo que crea el panel de mejoras
    //tiene los botones de las habilidades (estos tienen que ser botones)
    MejorasPanel(){
        
        // Título DISEÑO
        let design = this.add.rectangle(425, 230, 200, 35, 0xff69b4).setOrigin(0);
        let designText = this.add.text(530, 247, "DISEÑO", {
            font: 'bold 18px Arial',
            color: '#ffffff'
        }).setOrigin(0.5);

       // Título PROGRAMACIÓN
       let program = this.add.rectangle(735, 230, 200, 35, 0xe7d63c).setOrigin(0);
       let programText = this.add.text(840, 247, "PROGRAMACIÓN", {
            font: 'bold 18px Arial',
            color: '#ffffff'
       }).setOrigin(0.5);

        // Título GESTIÓN
        let management = this.add.rectangle(115, 230, 200, 35, 0x2ecc71).setOrigin(0);
        let managementText = this.add.text(220, 247, "GESTIÓN", {
            font: 'bold 18px Arial',
            color: '#ffffff'
        }).setOrigin(0.5);
        //TODO: hacer que cada boton tenga su logo

        //los botones que apareceran para las habilidades
        //esto son la posiciones temporales
        this.buttonSkill =[];
        // estas variables solo son para que se coloquen uno debajo del otro
        let single = 0;
        let you = 0;
        let all = 0;
        /**  recorre el array para colocar cada habilidad en su lugar
        1. mira que tipo es (gestion, diseño o programacion)
        2. crea un rectangulo que va a ser el boton interaculable
        3. escribe el nombre de la habilidad
        4. hacer que si haces click al método, aparezca la descripcion (mas detalles en el metodo description(description))
        */
        for (let i = 0; i < this.skillsList.length;++i){
            // determinar en que estado esta la habilidad (comprada, no comprada o maxeada)
            if(this.playerData.playerSkillsID.includes(this.skillsList[i].id - 1)){
                //Que si está al máxima la habilidad
                if(this.playerData.skillsLevels[this.playerData.playerSkillsID.indexOf(this.skillsList[i].id - 1)] === this.skillsList[i].cost.length - 1){
                    this.color = HABILITY_STATUSES['MaxedOut'].color;
                    this.hex = HABILITY_STATUSES['MaxedOut'].hex;
                }
                else{
                    this.color = HABILITY_STATUSES['Purchased'].color;
                    this.hex = HABILITY_STATUSES['Purchased'].hex;
                }
            }
            else{
            this.color = HABILITY_STATUSES['NotPurchased'].color;
            this.hex = HABILITY_STATUSES['NotPurchased'].hex
            }
            // aqui empieza a crear los botones de cada habilidad que esta en el JSON
            if (this.skillsList[i].type == "Management"){
                let skill = this.add.rectangle(90, 280 + (single * 50), 250, 30, 0x00120f).setOrigin(0,0).
            
                setStrokeStyle(2, this.color);

                let skillText = this.add.text(220, 295 + (single * 50), `${this.skillsList[i].name}`, {
                    font: 'bold 16px Arial',        
                    color: this.hex
                }).setOrigin(0.5);
                skill.setInteractive();
                skill.on('pointerover', ()=> {
                    skill.setFillStyle(0x0d4239)});
                skill.on('pointerout', ()=> {
                    skill.setFillStyle(0x00120f)});
                skill.on('pointerdown', ()=> {
                    this.Description(this.skillsList[i], skill, skillText)});
                
                ++single;
                this.buttonSkill.push(skill);
            }
            else if (this.skillsList[i].type == "Design"){
                let skill = this.add.rectangle(400, 280 + (you * 50), 250, 30, 0x00120f).setOrigin(0).
                setStrokeStyle(2, this.color);

                let skillText = this.add.text(530, 295 + (you * 50), `${this.skillsList[i].name}`, {
                    font: 'bold 16px Arial',        
                    color: this.hex
                }).setOrigin(0.5);
                skill.setInteractive();
                skill.on('pointerover', ()=> {
                    skill.setFillStyle(0x0d4239)});
                skill.on('pointerout', ()=> {
                    skill.setFillStyle(0x00120f)});
                skill.on('pointerdown', ()=> {
                    this.Description(this.skillsList[i], skill, skillText)});

                ++you;
                this.buttonSkill.push(skill);
            }
            else if (this.skillsList[i].type == "Programming"){
                let skill = this.add.rectangle(710, 280 + (all * 50), 250, 30, 0x00120f).setOrigin(0).
                setStrokeStyle(2, this.color);

                let skillText = this.add.text(840, 295 + (all * 50), `${this.skillsList[i].name}`, {
                    font: 'bold 16px Arial',        
                    color: this.hex
                }).setOrigin(0.5);
                skill.setInteractive();
                skill.on('pointerover', ()=> {
                    skill.setFillStyle(0x0d4239)});
                skill.on('pointerout', ()=> {
                    skill.setFillStyle(0x00120f)});
                skill.on('pointerdown', ()=> {
                    this.Description(this.skillsList[i], skill, skillText)});

                ++all;
                this.buttonSkill.push(skill)
            }
        }
    }
    //metodo que crea el panel de descripcion de la habilidad
    // este metodo es usado cuando se hace click a los botones interactuables
    // esto muestra la descripcion de la habilidad

    //TODO: hacer que apareza un paner de la habilidad escogida y que tengo un boton de quitar.
    Description(skill, rect, text){
        //primero destruye si ya ha escrito algo
        if (this.descriptionTitle) this.descriptionTitle.destroy();
        if (this.descriptionText) this.descriptionText.destroy();
        if (this.icon) this.icon.destroy();
        if (this.botonQuitar) this.botonQuitar.destroy();
        if (this.quitarText) this.quitarText.destroy();
        if (this.botonComprar) this.botonComprar.destroy();
        if(this.comprarText) this.comprarText.destroy();
        if(this.descriptionMarco) this.descriptionMarco.destroy();

        this.descriptionMarco = this.add.rectangle(550, 310, 500, 450, 0x00120f).setOrigin(0.5).setStrokeStyle(5, 0xFFFFFF);
        // titulo
        this.descriptionTitle = this.add.text(550, 150, "DESCRIPTION", {
            font: 'bold 18px Arial',        
            color: '#ffffff',
        }).setOrigin(0.5);

        //icono
        this.icon = this.add.graphics();
        this.drawTypeSymbol(this.icon, TYPE_STYLES[skill.type], 350, 125, 7);
        // quitar
        this.botonQuitar = this.add.rectangle (750, 125, 30, 30,0x00120f).setOrigin(0.5).
        setStrokeStyle(2, 0xffffff);
        this.quitarText = this.add.text(750, 125, "x", {
            font: 'bold 18px Arial',        
            color: '#ffffff',
        }).setOrigin(0.5);

        this.botonQuitar.setInteractive();

        this.botonQuitar.on('pointerover', ()=> {
            this.botonQuitar.setFillStyle(0x0d4239)});
        this.botonQuitar.on('pointerout', ()=> {
            this.botonQuitar.setFillStyle(0x00120f)});
        this.botonQuitar.on('pointerdown', ()=> {
            this.descriptionTitle.destroy();
            this.descriptionText.destroy();
            this.icon.destroy();
            this.botonQuitar.destroy();
            this.quitarText.destroy();
            this.botonComprar.destroy();
            this.comprarText.destroy();
            this.descriptionMarco.destroy();
        });
        //descripcion 
        this.type = null;
        if (skill.type == 'Management'){
            this.type = 'Gestión';
        } else if (skill.type == 'Programming') {
            this.type = 'Programación';
        } else if (skill.type == 'Design') {
            this.type = 'Diseño';
        }
        this.target = null;
        if (skill.targetType == 'single'){
            this.target = 'Uno';
        } else if (skill.targetType == 'you') {
            this.target = 'Tú';
        } else if (skill.targetType == 'all') {
            this.target = 'Todos';
        }
        const playerSkillPos = this.playerData.playerSkillsID.indexOf(skill.id - 1); 

        //Si ya tienes la habilidad se mejora
        if (playerSkillPos >= 0) {
            this.typeCost = 'Diseño';
        } else {
            this.typeCost = 'Programación';
        }
        //espacio en el texto
        this.space = " ";
        if ((skill.cost[this.playerData.skillsLevels[this.playerData.playerSkillsID.indexOf(skill.id - 1)] + 1 || 0] || "max") === "max") {
            this.typeCost = undefined;
            this.space = undefined;
        }

        this.descriptionText = this.add.text(550, 300, 
            `Tipo: ${this.type}\nObjetivo: ${this.target}\n\n${skill.descriptionshort}\n\n${skill.descriptionlarge}\n\nCoste: ${skill.cost[this.playerData.skillsLevels[this.playerData.playerSkillsID.indexOf(skill.id - 1)] + 1 || 0] + this.space + this.typeCost || "max"}\n`
            , {
            font: 'bold 14px Arial',        
            color: '#ffffff',
            wordWrap: {
            width: 300
            }
        }).setOrigin(0.5);

        //boton de comprar
        this.botonComprar = this.add.rectangle (550, 500, 200, 30,0x00120f).setOrigin(0.5).
        setStrokeStyle(2, 0xffffff);
        this.comprarText = this.add.text(550, 500, "Comprar", {
            font: 'bold 18px Arial',        
            color: '#ffffff',
        }).setOrigin(0.5);
        //hacerlo interactuable
        this.botonComprar.setInteractive();

        this.botonComprar.on('pointerover', ()=> {
            this.botonComprar.setFillStyle(0x0d4239)});
        this.botonComprar.on('pointerout', ()=> {
            this.botonComprar.setFillStyle(0x00120f)});
        this.botonComprar.on('pointerdown', ()=> {
            this.buy(skill, rect, text)});

    }

    // dibujar el simbolo de cada tipo
    drawTypeSymbol(graphics, style, x, y, radius) {
        graphics.clear();
        graphics.lineStyle(3, style.color, 1);
        //Con un switchi se dibuja la forma correcta
        if (style.shape === 'circle') {
            graphics.strokeCircle(x, y, radius);
        } else if (style.shape === 'triangle') {
            graphics.strokeTriangle(x, y - radius, x - radius, y + radius, x + radius, y + radius);
        } else {
            graphics.strokeRect(x - radius, y - radius, radius * 2, radius * 2);
        }
    }
    //los marcos que se ven en el fondo de la tienda
    Marcos(){
        this.marcoInfoProfe = this.add.rectangle(0, 0, 400, 210, 0x00120f).setOrigin(0).setStrokeStyle(5, 0xFFFFFF);
        this.marcoInfoEnergy = this.add.rectangle(400, 0, 700, 210, 0x00120f).setOrigin(0).setStrokeStyle(5, 0xFFFFFF);
        this.marcoMejoras = this.add.rectangle(0, 210, 1100, 410, 0x00120f).setOrigin(0).setStrokeStyle(5, 0xFFFFFF);
    }

    // esto es llamado cada vez que pulsas el boton de comprar
    buy(skill, rect, text){
        //La posicion dentro del array de la skill en cuestión
        const playerSkillPos = this.playerData.playerSkillsID.indexOf(skill.id - 1); 
        //Si ya tienes la habilidad se mejora
        if (playerSkillPos >= 0) {
            const currentLevel = this.playerData.skillsLevels[playerSkillPos];

            // Evita mejorar si ya está al nivel máximo
            if (currentLevel + 1 >= skill.cost.length) {
                return;
            }

            const cost = skill.cost[currentLevel + 1];

            if (this.designPoints >= cost) {
                //Se resta la pasta
                this.designPoints -= cost;
                this.playerData.designPoints = this.designPoints;
                this.designText.setText(`Diseño: ${this.designPoints}`);

                // Subimos el nivel en playerData
                this.playerData.skillsLevels[playerSkillPos] = currentLevel + 1;

                // Actualizar color
                if (currentLevel + 1 === skill.cost.length - 1) {
                    rect.setStrokeStyle(2, HABILITY_STATUSES['MaxedOut'].color);
                    text.setColor(HABILITY_STATUSES['MaxedOut'].hex);
                } else {
                    rect.setStrokeStyle(2, HABILITY_STATUSES['Purchased'].color);
                    text.setColor(HABILITY_STATUSES['Purchased'].hex);
                }

                this.sound.play('getskill', { volume: 0.5 });
                this.Description(skill, rect, text);
            }
        } 
    // Si no tienes la habilidad
        else {
            const cost = skill.cost[0];

            if (this.programmingPoints >= cost) {
                //Restar el coste
                this.programmingPoints -= cost;
                this.playerData.programmingPoints = this.programmingPoints;
                this.programmingText.setText(`Programación: ${this.programmingPoints}`);

                this.playerData.playerSkillsID.push(skill.id - 1);
                this.playerData.skillsLevels.push(0);

                // Actualizar color (por si hubiera alguna habilidad de 1 solo nivel)
                if (skill.cost.length === 1) {
                    rect.setStrokeStyle(2, HABILITY_STATUSES['MaxedOut'].color);
                    text.setColor(HABILITY_STATUSES['MaxedOut'].hex);
                } else {
                    rect.setStrokeStyle(2, HABILITY_STATUSES['Purchased'].color);
                    text.setColor(HABILITY_STATUSES['Purchased'].hex);
                }

                this.sound.play('getskill', { volume: 0.5 });
                this.Description(skill, rect, text);
            }
        }
    }
}