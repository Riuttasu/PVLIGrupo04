//Creo una clase llamada managementscene
//Heredo la clase scene de phase para que funcione como una escena de juego, Prgeuntar Toni
//Dentro describo lo que hara mi escena
import Player from '../gameObjects/ManagementGame/Player.js';
import Ball from '../gameObjects/ManagementGame/Ball.js';
import InfoBar from '../gameObjects/ManagementGame/InfoBar.js';
import pausableScene from './pausableScene.js';
export default class ManagementGame extends pausableScene{

   // Scena del mimjuego de gestión en esta se controla la lógica del juego. En este juego se carcteriaza porque el jugador debe de lanzar
   // diversas bolas hacia arriba y conseguir juntar 3 del mismo color, al conseguirlo  se eliminarán las bolas y  conseguira puntos, el juego se pasa al llegar al objetivo previsto
init(datos)
{
   this.playerData = this.registry.get('playerData');
}
  LeerArchivo()
{
    let levels = this.cache.json.get('levelsGestion'); 
     let IdLevel = this.playerData.level; 
     let LevelSelected = null; 
let i = 0; 
while(i<levels.length)
{
   if(levels[i].id == IdLevel && LevelSelected == null)
   {
    LevelSelected = levels[i]; 
   }
   i++; 
}
  if (LevelSelected == null)  
  {
     this.LevelRandom(); 
      return; 
  }

   this.nivel = LevelSelected.Level; 
   console.log(this.nive + " " + LevelSelected.Level);
   this.limit = LevelSelected.Time; 

    for(let f = 0; f < this.nivel.length; f++) // lo relleno
    {
        for(let c = 0; c < this.nivel[f].length; c++)
        {
            let color = this.nivel[f][c];

            let ball = new Ball(this, 0, 0, 0, color, 0);

            this.placeball(ball, f, c);
        }
    }
}
    constructor()
    {
        super({key: 'ManagementGame'});
    }
    
    CreateBall() // Metodo que crea las bolas 
    {
      
        
         let ball= new Ball(this,this.player.x,this.player.y,1000,this.color,this.player.angleFlecha);
         
        this.ballsDisparadas.push(ball);  // push como los vectores amo los vectoresç
         this.physics.add.collider(ball,this.Wall,() =>{ this.stopball(ball); });

         let i = 0; 
         let j = 0; 
         let colcoada = false;
         while(i<this.filas && !colcoada)
         {
           j = 0;
          while(j<this.columnas && !colcoada)
          {
           
             this.physics.add.collider(ball,this.balls[i][j], () =>{this.stopball(ball); });
            j++;
          }
          i++;
         }
          this.color = Phaser.Math.Between(0, 2);
          this.info.UpdateColor(this.color);
          
    }
     Rellena() // Metodo de testeo para ver la cuadricula rellena
{
    for(let f = 0; f < this.filas; f++)
    {
        for(let c = 0; c < this.columnas; c++)
        {
            let color = Phaser.Math.Between(0, 2);

            let ball = new Ball(this, 0, 0, 0, color, 0);

            this.placeball(ball, f, c);
        }
    }
}
    stopball(ball) // Metodo que para las bolas
    {
      if (ball.Placed)
      {
        return; 
      }
      ball.Placed = true;
       let columna = Math.round((ball.x - this.StartX) / ball.displayWidth);
       let fila = Math.round((ball.y - this.StartY) / ball.displayHeight);

       let celda = this.SearchFreeCell(fila,columna); // busco la celda libre
    if (celda == null) // sino hay libre elimino
    {
        ball.destroy(); 
        return; 
      
    }
    this.placeball(ball, celda[0], celda[1]);
    // Paro la bola
    ball.body.setVelocity(0, 0);
    ball.body.setAcceleration(0, 0);
    ball.body.moves = false;
    this.Match(celda[0],celda[1]); 
    }

    SearchFreeCell(fila,columna) // Metodo para buscar la celda mas cercana a la colision 
    {
         if(fila < 0 || fila >= this.filas || columna < 0 || columna >= this.columnas) 
         {
          return null; 
         }
  
         if(this.balls[fila][columna] === null) // Si ya la posicion creada esta bien simplemente es esa
         {
          return [fila,columna];
         }
         let StartF = Phaser.Math.Clamp(fila-1,0, this.filas-1) //Evitamos salirnos de los limites
         let EndF = Phaser.Math.Clamp(fila + 1, 0, this.filas - 1);//Evitamos salirnos de los limites

         let StartC = Phaser.Math.Clamp(columna-1,0, this.columnas-1) //Evitamos salirnos de los limites
         let EndC = Phaser.Math.Clamp(columna + 1, 0, this.columnas - 1);//Evitamos salirnos de los limites

         let MinDistance = Infinity; //Tenemos que cojer la posición mas cerdana a la colision
         let FreeF = -1; 
         let FreeC = -1;

         let f = StartF; 
         
         while(f<=EndF) //Esto antes era una busqueda pero lo converti en un recordio de ahi el while leugo lo cambio si me da tiempo
         {
             let c = StartC; 
             while(c<=EndC)
          {
            if(this.balls[f][c] === null)
            {
              let distancia = Phaser.Math.Distance.Between(fila,columna,f,c);
              if (distancia < MinDistance)
                {
                    MinDistance = distancia;
                    FreeF = f;
                    FreeC = c;
                }

            }
            c++;
          }
          f++;
         }
      if (FreeF!== -1)
      {
      return [FreeF,FreeC];
      }

      return null;
    }

    GetX(columna, ball) //Metodo para traducir cordenada x a pos pantalla
    {
       return  this.StartX + columna * ball.displayWidth;
       
    }
     GetY(fila, ball) //Metodo para traducir cordenada y a pos pantalla
    {
       return this.StartY + fila* ball.displayHeight; 
    }
    create() //Feo pero feo el codigo este
    {
        this.sound.play('minigameMusic', { loop: false });
      super.create(); // Create de pausableScene para poder pausar
        let Background =this.add.image(0,0,'BackgroundManagment'); // Cargo el fondo
        Background.setOrigin(0,0);  //Pongo su origen en el 0
        Background.setDisplaySize(1100,620);
      
        
        this.nivel //Nivel en el que estoy
        this.limit = 1800 // Tiempo expresado en segundos // esto se leria de un archivo mejor
        this.player =  new Player(this,500,400,'player');

        this.teclado = this.input.keyboard.createCursorKeys();

        this.balls = []; 
         this.info = new InfoBar(this); 

        this.color = 0; 
        this.info.UpdateColor(this.color);

        this.ballsDisparadas = [];
        this.Point = 1; 
        this.Goat = 2; 
       

       this.filas = 5;  // preguntar a toni sobre los array bidimensionales en java
       this.columnas = 22; 

       this.PreviousShot = false; // Para no spwanear
       
       this.Wall = this.add.rectangle(300,50,10000,10); // Provisional
       this.physics.add.existing(this.Wall,true);
       this.StartX = 30; //Donde empieza la cuadricula
       this.StartY =  this.Wall.y + this.Wall.height; //Donde empeiza la cuadricula
       for(let f = 0; f<this.filas;f++)
       {
        this.balls[f] =[];
         for(let c = 0; c<this.columnas;c++)
         {
            this.balls[f][c] = null; // preguntar  a toni sobre las matrices
            
         }
       
       }
       this.LeerArchivo();
      
       
   
       

     


   
    }
     placeball(ball,fila,columnas)
     {
       if(fila<0 || fila >=this.filas || columnas<0 || columnas>=this.columnas)
       {
       
        return;
       }
       if (this.balls[fila][columnas] != null)
       {
        
          return; 
       } 
       let x = this.GetX(columnas,ball)  //Anotacion no se pone ball.sprite.etc porque ball ya es un sprite en si soy bola
       let y = this.GetY(fila,ball)
    

       ball.setPosition(x,y);
       ball.body.setVelocity(0, 0);
       ball.body.setAcceleration(0, 0);
       ball.body.moves = false;
       this.balls[fila][columnas] = ball; //No me gusta java decidido
     }
    GetNeighbors(filas,columnas)
    {
      let vecino =  []; 
        for(let i = -1;  i <= 1; i++)
        {
          for(let j = -1;  j <= 1; j++)
          {
               if( i != 0 || j != 0)
               {
                if (filas+i >= 0 && filas+i<this.filas)
                {
                  if (columnas+j >= 0 && columnas+j<this.columnas)
                  {
                      vecino.push([filas+i, columnas + j]);
                  }
                }
               }
          }
        }
        return vecino; 
    }
    GetConnectedBalls(fila, columna, color, visitadas, grupo)
    {
       if (!(fila >= 0 && fila<this.filas && columna >= 0 && columna<this.columnas))
       {
        return;
       }
       if (this.balls[fila][columna] ==null)
       {
        return; 
       }

      if (visitadas.has(fila +","+columna))
      {
        return; 
      }
      if (this.balls[fila][columna].color !== color)
      {
        return; 
      }
      visitadas.add(fila +","+columna);

      grupo.push({ball: this.balls[fila][columna],
        fila: fila, 
        columna:columna
      }); 
      
      let vecinos = this.GetNeighbors(fila,columna); 
      for(let i = 0; i<vecinos.length;i++)
      {
        this.GetConnectedBalls(vecinos[i][0],vecinos[i][1],color,visitadas,grupo)
      }
       
    }

    Match(fila,columna)
    {
          let col = this.balls[fila][columna].color; 
          let visitadas = new Set(); //VIVA EL SET LOS VECTORES Y TODO LO YA CREADO
          let grupo =[]; 
          this.GetConnectedBalls(fila,columna,col,visitadas,grupo);
        
          if(grupo.length < 3)
          {
            return;
          }
          for(let i = 0; i < grupo.length; i++)
          {
            let f = grupo[i].fila; 
            let c = grupo[i].columna; 
           
            grupo[i].ball.destroy(); 
             this.balls[f][c] = null; 
          
          }
          this.info.addScore(this.Point); 

    }

    update(dt)
    {
      this.limit-= dt/1000;
        if (this.minigameTime <= 0) { this.EndMinigame(false);}; 

      if (this.info.Score == this.Goat)
      {
         this.scene.launch('minigameEndScene', {
    win: true,
    key: 'ManagementGame'
});
      }
      this.info.update(); 
        let disparoActual = this.player.key.W.isDown;
       if(disparoActual && !this.PreviousShot)
       {
        this.CreateBall();
        
       }
        this.PreviousShot = disparoActual;

      this.player.move();
      
    }

    LevelRandom()
    {
        
      for(let i = 0; i < 2; i++)
      {
        for(let j= 0; j < this.columnas; j++)
        {
           let color  = Phaser.Math.Between(0, 2);
           let ball = new bBall(this,0,0,0,color,0); 
           this.placeball(ball,i,j); 
        }
      }

     
    }
}
