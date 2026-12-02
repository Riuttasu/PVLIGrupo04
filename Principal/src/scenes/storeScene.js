import Skill from '../gameObjects/RPG/Skill.js';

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
    NotPurchased: { color: 0xff0000, hex: '#ff0000', label: 'NotPurchased' },   // no comprado
    Purchased:    { color: 0x0ff138, hex: '#0ff138', label: 'Purchased' },       // comprado pero no maxeado
    MaxedOut:     { color: 0x8234db, hex: '#8234db', label: 'Maxed Out' }        // maxeado
};

export default class StoreScene extends Phaser.Scene {
    constructor() {
        super({ key: 'StoreScene' });
    }
    init() {
        this.playerData = this.registry.get('playerData');
        this.skillsData = this.registry.get('skillsData');
    }
    create(){
        // varialbles
        
        //La musica
        this.musicBackground = this.sound.add('shopsong', { //La configuro como que al llegar al final se repite y con su volumen
            loop: true,
            volume: 0.2
        }); 
        this.musicBackground.play();  //La enciendo

        //Efectos de sonido
       
       


        //jugador actual (esto esta en el json de characterData)
        const characters = this.cache.json.get('characterData');
        this.currentProf = characters[this.playerData.characterID ];

        //la energia de cada tipo:
        this.managementPoints =this.playerData.managementPoints;
        this.designPoints = this.playerData.designPoints;
        this.programmingPoints = this.playerData.programmingPoints;

// PUNTOS DE PRUEBA
this.playerData.managementPoints = 100;
this.playerData.programmingPoints = 100;
this.playerData.designPoints = 100;

// Actualizamos las variables de la tienda
this.managementPoints = this.playerData.managementPoints;
this.programmingPoints = this.playerData.programmingPoints;
this.designPoints = this.playerData.designPoints;



        //habilidades existentes en el JSON
        const skills = this.cache.json.get('skillsData').map(data => new Skill(data));
        //lista de habilidades que tiene el jugador
        this.skillsList = [];
        for (let i = 0; i < skills.length; i++) {
            this.skillsList.push(skills[i]);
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

        this.salir = this.add.rectangle (920, 600, 200, 30,0x00120f).setOrigin(0.5).
        setStrokeStyle(2, 0xffffff);
        this.salirText = this.add.text(920, 600, "Salir", {
            font: 'bold 18px Arial',        
            color: '#ffffff',
        }).setOrigin(0.5);
        this.salir.setInteractive();

        this.salir.on('pointerover', ()=> {
            this.salir.setFillStyle(0x0d4239)});
        this.salir.on('pointerout', ()=> {
            this.salir.setFillStyle(0x00120f)});
        this.salir.on('pointerdown', ()=> { this.musicBackground.stop();
           this.scene.start('MenuScene');});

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

        // Los puntos que tiene de cada tipo
        this.profStadisticsContainer = this.add.container(250, 50)
        this.managementText = this.add.text(0, 0, `${this.managementPoints}`, {
            font: 'bold 18px Arial',        
            color: TYPE_STYLES['Management'].hex
        }).setOrigin(0.5);

        this.designText = this.add.text(0, 50, `${this.designPoints}`, {
            font: 'bold 18px Arial',        
            color: TYPE_STYLES['Design'].hex
        }).setOrigin(0.5);

        this.programmingText = this.add.text(0, 100, `${this.programmingPoints}`, {
            font: 'bold 18px Arial',        
            color: TYPE_STYLES['Programming'].hex
        }).setOrigin(0.5);
        this.profStadisticsContainer.add([this.managementText, this.designText, this.programmingText]);

        //barra de energy
        //no se como ponerlo TnT
          this.managementButton = this.add.circle(  680, 90, 20, 0x00120f).setStrokeStyle(2, 0x2ecc71);

         this.managementButtonText = this.add.text(  680, 90, "+", {
        font: 'bold 25px Arial',
        color: '#2ecc71'
    }
).setOrigin(0.5);

this.managementButton.setInteractive(); 

this.managementButton.on('pointerdown', () =>{ this.upgradeManagement(); })

  }

upgradeManagement()
{
    console.log("holaaaaaa")
    let cost = 10;
    if(this.managementPoints < cost)
    {
        console.log("jaen")
        return; 
    }

     console.log("Murcia")
    this.managementPoint -= cost; 
  // aumentamos el aura
    this.maxEnergy +=10; 
    this.currentEnergy += 10; 
    this.displayedEnergy += 10; 

     //Reproducimos sonido de compra
          this.sound.play('getskill', {
        volume: 0.5}); 

    this.managementText.setText(`${this.managementPoints}`); 

    this.energyGraphics.clear(); 
    this.drawOnlyHealthBar(); 


}



    drawOnlyHealthBar(){
        // Borramos la energía
        this.energyGraphics = this.add.graphics(); //Objeto vacío donde describiremos la forma de la barra
        const g = this.energyGraphics;
        g.clear(); 
        // Preparamos una nueva
        const bx = 350, by = 50, bw = 260, bh = 80; //posiciones y tamaño de la barra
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
        this.energyText = this.add.text(460, 77, '', {
            font: 'bold 16px Arial',
            color: '#2c3e50'
        }).setOrigin(0.5);
        this.energyText.setText(`Energía: ${this.currentEnergy}/${this.maxEnergy}`);
    }

    







    //metodo que crea el panel de mejoras
    //tiene los botones de las habilidades (estos tienen que ser botones)
    MejorasPanel(){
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
        // Título DISEÑO
        let design = this.add.rectangle(265, 230, 200, 35, 0xff69b4).setOrigin(0);
        let designText = this.add.text(365, 247, "DISEÑO", {
        font: 'bold 18px Arial',
        color: '#ffffff'
        }).setOrigin(0.5);

       // Título PROGRAMACIÓN
       let program = this.add.rectangle(505, 230, 200, 35, 0xe7d63c).setOrigin(0);
       let programText = this.add.text(605, 247, "PROGRAMACIÓN", {
        font: 'bold 18px Arial',
       color: '#ffffff'
       }).setOrigin(0.5);

      // Título GESTIÓN
      let management = this.add.rectangle(25, 230, 200, 35, 0x2ecc71).setOrigin(0);
      let managementText = this.add.text(125, 247, "GESTIÓN", {
      font: 'bold 18px Arial',
      color: '#ffffff'
      }).setOrigin(0.5);
      
        for (let i = 0; i < this.skillsList.length;++i){
            this.color = HABILITY_STATUSES['NotPurchased'].color;
            this.hex = HABILITY_STATUSES['NotPurchased'].hex
            for(let j = 0; j < this.currentProf.skills.length; ++j){
                if (this.currentProf.skills[j] == this.skillsList[i].id){
                    this.color = HABILITY_STATUSES['Purchased'].color;
                    this.hex = HABILITY_STATUSES['Purchased'].hex;
                }
            }
            if (this.skillsList[i].type == "Management"){
                let skill = this.add.rectangle(25, 280 + (single * 50), 200, 30, 0x00120f).setOrigin(0).
            
                setStrokeStyle(2, this.color);

                let skillText = this.add.text(120, 290 + (single * 50), `${this.skillsList[i].name}`, {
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
                let skill = this.add.rectangle(265, 280 + (you * 50), 200, 30, 0x00120f).setOrigin(0).
                setStrokeStyle(2, this.color);

                let skillText = this.add.text(360, 290 + (you * 50), `${this.skillsList[i].name}`, {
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
                let skill = this.add.rectangle(505, 280 + (all * 50), 200, 30, 0x00120f).setOrigin(0).
                setStrokeStyle(2, this.color);

                let skillText = this.add.text(600, 290 + (all * 50), `${this.skillsList[i].name}`, {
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
            }
        }
    }
    //metodo que crea el panel de descripcion de la habilidad
    // este metodo es usado cuando se hace click a los botones interactuables
    // esto muestra la descripcion de la habilidad
    Description(skill, rect, text){
        //primero destruye si ya ha escrito algo
        if (this.descriptionTitle) { // titulo que solo va a poner "DESCRITION"
            this.descriptionTitle.destroy();
        }
        if (this.descriptionText) { // la descripcion de verdad
            this.descriptionText.destroy();
        }
        if (this.icon) { // la descripcion de verdad
            this.icon.destroy();
        }

        // titulo
        this.descriptionTitle = this.add.text(920, 75, "DESCRIPTION", {
            font: 'bold 18px Arial',        
            color: '#ffffff',
        }).setOrigin(0.5);

        //icono
        this.icon = this.add.graphics();
        this.drawTypeSymbol(this.icon, TYPE_STYLES[skill.type], 1050, 50, 7);
        //descripcion 
        this.descriptionText = this.add.text(780, 100, 
            `Tipo: ${skill.type}\nObjetivo: ${skill.targetType}\n\n${skill.descriptionshort}\n\n${skill.descriptionlarge}\n\nCoste: ${skill.cost}\n`
            , {
            font: 'bold 14px Arial',        
            color: '#ffffff',
            wordWrap: {
            width: 300
            }
        }).setOrigin(0);

        this.botonComprar = this.add.rectangle (920, 500, 200, 30,0x00120f).setOrigin(0.5).
        setStrokeStyle(2, 0xffffff);
        this.comprarText = this.add.text(920, 500, "Comprar", {
            font: 'bold 18px Arial',        
            color: '#ffffff',
        }).setOrigin(0.5);
        this.botonComprar.setInteractive();

        this.botonComprar.on('pointerover', ()=> {
            this.botonComprar.setFillStyle(0x0d4239)});
        this.botonComprar.on('pointerout', ()=> {
            this.botonComprar.setFillStyle(0x00120f)});
        this.botonComprar.on('pointerdown', ()=> {
            this.buy(skill, rect, text)});

    }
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
        this.marcoInfoProfe = this.add.rectangle(0, 0, 310, 210, 0x00120f).setOrigin(0).setStrokeStyle(5, 0xFFFFFF);
        this.marcoInfoEnergy = this.add.rectangle(310, 0, 430, 210, 0x00120f).setOrigin(0).setStrokeStyle(5, 0xFFFFFF);
        this.marcoMejoras = this.add.rectangle(0, 210, 740, 410, 0x00120f).setOrigin(0).setStrokeStyle(5, 0xFFFFFF);
        this.marcoDescription = this.add.rectangle(740, 0, 360, 620, 0x00120f).setOrigin(0).setStrokeStyle(5, 0xFFFFFF);
    }
    buy(skill, rect, text){


        let point = 0;
        let cost = skill.cost;

     // Miramos si ya tienes la habilidad
     if(this.currentProf.skills.includes(skill.id))
     {
      point = this.designPoints
      if(point>= skill.cost)
      {
        this.designPoints -= cost; 
         // Aqui tendriamos que cambiarlo del archivo
         this.designText.setText(`${this.designPoints}`);
          console.log("Habilidad mejorada");
      }
      else{return}
     }
     else{
        point = this.programmingPoints;
      if(point>= skill.cost)
      {
         this.programmingPoints -= cost; 
         // Aqui tendriamos que cambiarlo del archivo
         this.managementText.setText(`${this.managementPoints}`);
          console.log("Habilidad comprada");
      }
      else{return}
     }


        // añadir a la lista de habilidades del profe la nueva habilidad
        this.currentProf.skills.push(skill.id);
        console.log(this.currentProf.skills);

        //Reproducimos sonido de compra
          this.sound.play('getskill', {
        volume: 0.5
    });
        // cambiar el color del rectangulo
        rect.setStrokeStyle(2, HABILITY_STATUSES['Purchased'].color);
        text.setColor(HABILITY_STATUSES['Purchased'].hex);
    }
}