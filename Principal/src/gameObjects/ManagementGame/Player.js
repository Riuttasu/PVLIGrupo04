export default class Player extends Phaser.GameObjects.Container{

    constructor(scene,x,y)
    {
        super(scene,x,y)

        this.arrow= scene.add.image(0,-100,'Arrow'); 
        this.profe = scene.add.image(0,500,'Player'); 
        this.add([this.arrow, this.profe]); 
        scene.add.existing(this);

        this.setScale(0.2);
        this.profe.setScale(2);
       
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

    if (this.angleFlecha >= -180 && this.angleFlecha <= 0)
    {
        this.arrow.setAngle(this.angleFlecha);
    }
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