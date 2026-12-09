import ProgObject from "../gameObjects/Programming/ProgObject.js";
import ProgPlayer from "../gameObjects/Programming/ProgPlayer.js";
import Minigametimer from "../gameObjects/UI/MinigameTimer.js";
import pausableScene from "./pausableScene.js";

/**
 * Escena del minijuego de programacion
 */
export default class programmingMinigame extends pausableScene {
    constructor()
    {
        super('programmingMinigame')
    }
    init(data)
    {
        data.minigameTime ? this.minigameTime = minigameTime : this.minigameTime = 10;
        data.numObjects ? this.numObjects = minigameObjects : this.numObjects = 25;
    }
    create(){    
        this.sound.play('minigameMusic', { loop: false });
        super.create();
        // Tiempo transcurrido
        this.timePassed = 0; 
        // Fondo
        let background = this.add.image(0,0,'BackgroundProgramming');
        background.setOrigin(0,0);
        background.setDisplaySize(this.scale.width,this.scale.height);
        // Barra de tiempo de minijuego
        this.bar = new Minigametimer(this,20,20,this.minigameTime);
        // Jugador
        this.player = new ProgPlayer(this,this.scale.width/2,this.scale.height-this.scale.height/9);
        // Spawn de objetos
        this.timePerObject = Math.max((this.minigameTime-2)/this.numObjects,0); // Calcula cada cuanto va a tener q spawnearse un objeto, maxtime-2 para dar margen de caida
        this.objectsSpawned = 0; // Numero de objetos spawneados
        this.lastObject = 0; // Tiempo desde el ultimo objeto
        this.lastObjectX = this.scale.width/2; // Posicion del ultimo objeto, para no hacerlo imposible
        // Colisiones de objetos
        this.objects = this.add.group(); // grupo de objetos que caen
        this.physics.add.collider(this.objects,this.player,this.objectPickedUp,null,this); // Collider del grupo de objetos con el jugador
    }
    update(t,dt)
    {
        // Tiempo del minijuego
        this.timePassed+= dt/1000;
        if (this.minigameTime-this.timePassed <= 0) { this.EndMinigame(true);} // Acaba si se acaba el tiempo
        else this.bar.updateBar(this.timePassed);
        // Spawn de objetos si se ha cumplido el tiempo
        this.lastObject+=dt/1000;
        if (this.objectsSpawned < this.numObjects && this.lastObject > this.timePerObject)
        {
            this.spawn();
            this.lastObject=0;
        }

    }
    // Funcion para spawnear un nuevo objeto que va a caer en la escena
    spawn()
    {
        
        // Constantes
        const objectXPadding = 20; // Margen que se da entre los bordes de la pantalla para que no toque los extremos
        const objectXBetWeen = this.scale.width/6; // Margen entre el objeto spawneado y el anterior   
        // Nombre del objeto viene de jeison
        const name = Phaser.Utils.Array.GetRandom(this.cache.json.get('progobjects'));
        // Aumenta el numero de objetos spawneado
        ++this.objectsSpawned;
        // Anade al grupo de objetos un nuevo objeto en posiciones random cercanas al antiguo
        let minNewX = Phaser.Math.Clamp(this.lastObjectX-objectXBetWeen,objectXPadding,this.scale.width-objectXPadding);
        let maxNewX = Phaser.Math.Clamp(this.lastObjectX+objectXBetWeen,objectXPadding,this.scale.width-objectXPadding);
        let newX = Phaser.Math.RND.between(minNewX,maxNewX);
        // Spawn
        this.objects.add(new ProgObject(this,newX,0,name));
        // Guarda la ultima posicion X del objeto que se acaba de spawnear
        this.lastObjectX = newX;
    }
    // Cuando se detecta una colision entre uno de los objetos y el jugador
    objectPickedUp(object,player)
    {
        // Destruye el objeto
        object.destroy();
        // TODO : lo que dijo toni de hacer como un array y pillar los que no se usen
    }
    // Funcion para terminar el minijuego, isWin = si se ha ganado
    EndMinigame(iswin)
    {
        // Lanza la escena superpuesta del panel de final de minijuego
        this.scene.launch('minigameEndScene',{win : iswin, key : this.scene.key});
    }
}