/** escena principal de minigame de design*/
import Player from '../gameObjects/MinijuegoDesign/player.js';
import Obstacles from '../gameObjects/MinijuegoDesign/obstacles.js';
import Minigametimer from '../gameObjects/UI/MinigameTimer.js';
import pausableScene from './pausableScene.js';
/** Esta sera la escena del juego de diseño donde creara el jugador y el obstaculo */
export default class DesignGame extends pausableScene{
    constructor(timeGame = 10)
    {
         super({key:'DesignGame'});
         this.panel = false;
         this.timeGame = timeGame; // tiempo de juego en segundos
    }
    init(){

    }
    preload() {
    }
        
    create() {

        this.physics.world.setBounds(
            0, // x inicial
            0,
            this.cameras.main.width, // ancho
            this.cameras.main.height/ 1.5, // alto
        );

        this.sound.play('minigameMusic', { loop: false });
        super.create(); // Create de pausablescene para poder pausar
        // fondo de la escena
        let background = this.add.image(0, 0, 'BackgroundDesign');
        background.setOrigin(0, 0);
        background.setDisplaySize(this.scale.width,this.scale.height);

        // creamos objetos del juego
        this.player = new Player(this, 100, 275, 600); 
        this.obstacles = this.add.group();
        //times en segundos
        this.timeMax = 2; // tiempo maximo para generar obstaculos
        this.timeMin = 1; // y este es el minimo
        this.randomTime; // el timepo que va a tardar en generar el siguiente obstaculo
        this.timeNow = 0; // tiepo actual
        this.randomTime = Phaser.Math.RND.between(this.timeMin * 1000, this.timeMax * 1000); 
        this.colision = false;
        // Barra de tiempo
        this.timepassed = 0;
        this.bar = new Minigametimer(this,20,20,this.timeGame);
    }
    update(t, dt){
        this.timepassed += dt/1000; // restamos el tiempo transcurrido desde la ultima actualizacion
        if(this.timeGame - this.timepassed <= 0){
            this.isGameOver(true); // si se acaba el tiempo, el jugador gana
        }
        else this.bar.updateBar(this.timepassed);
        this.timeNow += dt; // sumamos el tiempo transcurrido desde la ultima actualizacion
        // genera un tiempo aleatorio entre el minimo y el maximo
        if (this.timeNow >= this.randomTime) {
            this.spawnObstacles();
            this.timeNow = 0;
        }
    }
    // meotodo en la que genera un obstaculo y lo añade al grupo "Obstacles". 
    // Uso: es llamado en el metodo update() cuando el tiempo transcurrido desde la ultima 
    // generacion de obstaculos es mayor o igual al tiempo aleatorio generado entre el minimo y el maximo.
    spawnObstacles() {
        this.obstacles.add(new Obstacles(this, 1000, 325, this.player)); 
        this.randomTime = Phaser.Math.RND.between(this.timeMin * 1000, this.timeMax * 1000); 
    }
    // metodo para eliminar un obstaculo del grupo "Obstacles" y de la escena.
    // Uso: es llamado en el metodo preUpdate() de la clase Obstacles cuando el obstaculo 
    // sale de la pantalla por la izquierda.
    remove(object){
        this.obstacles.remove(object, true, true); // elimina el obstaculo del grupo y de la escena
    }
    //metodo que determina el final del juego
    //es llamado cuando colisiona con el obstaculo o cuando se acaba el tiempo del juego
    isGameOver(win){
        this.scene.launch('minigameEndScene', { win: win, key:this.scene.key }); 
    }
    destroyPlayer(){
        this.player.destroy();
    }
}