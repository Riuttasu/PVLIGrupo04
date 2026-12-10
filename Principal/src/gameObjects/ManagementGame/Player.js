export default class Player extends Phaser.GameObjects.Container{

    constructor(scene,x,y)
    { 
             let playerData = scene.registry.get('playerData'); 

        let characters = scene.cache.json.get('characterData'); 

        let currentProf = characters[playerData.characterID]; 

         let chibi = currentProf.sprite + 'C';
       




        
     
        super(scene,x,y)
  
        this.arrow= scene.add.image(50,100,'Arrow'); 
        this.profe = scene.add.image(-400,-300,chibi); 
        this.add([this.arrow, this.profe]); 
        scene.add.existing(this);

      this.arrow.setScale(0.2);
     this.profe.setScale(0.05);
     
       
      this.angleFlecha = 0;
      this.arrow.setAngle(this.angleFlecha); // para girar solo la flecha
      this.key = this.scene.input.keyboard.addKeys('W,A,D');
        
      
    }
    move()
{
    if (this.key.A.isDown)
    {
        this.angleFlecha -= 2;
    }
    else if (this.key.D.isDown)
    {
        this.angleFlecha += 2;
    }


    this.angleFlecha = Phaser.Math.Clamp(this.angleFlecha, -180, 0);
    this.arrow.setAngle(this.angleFlecha);
}
    init()
    {

    }
    preload()
    {

    }
    create()
    {
    
    }
    update()
    {

    }
}