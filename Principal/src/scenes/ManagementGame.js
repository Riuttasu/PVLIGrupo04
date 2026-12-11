//Creo una clase llamada managementscene
//Heredo la clase scene de phase para que funcione como una escena de juego, Prgeuntar Toni
//Dentro describo lo que hara mi escena
import Player from '../gameObjects/ManagementGame/Player.js';
import Ball from '../gameObjects/ManagementGame/Ball.js';
import InfoBar from '../gameObjects/ManagementGame/InfoBar.js';
import pausableScene from './pausableScene.js';
import Minigametimer from '../gameObjects/UI/MinigameTimer.js';
export default class ManagementGame extends pausableScene {

    // Scena del mimjuego de gestión en esta se controla la lógica del juego. En este juego se carcteriaza porque el jugador debe de lanzar
    // diversas bolas hacia arriba y conseguir juntar 3 del mismo color, al conseguirlo  se eliminarán las bolas y  conseguira puntos, el juego se pasa al llegar al objetivo previsto
    init(datos) {
        this.playerData = this.registry.get('playerData');
    }
    LeerArchivo() {
        let levels = this.cache.json.get('levelsGestion');
        let IdLevel = this.playerData.level;
        let LevelSelected = null;
        let i = 0;
        while (i < levels.length) {
            if (levels[i].id == IdLevel && LevelSelected == null) {
                LevelSelected = levels[i];
            }
            i++;
        }
        if (LevelSelected == null) {
            this.LevelRandom();
            return;
        }


        this.nivel = LevelSelected.Level;
        this.limit = LevelSelected.Time;
        this.Goat = LevelSelected.Goat;

        this.filas = this.nivel.length + this.extrafilas;
        this.columnas = this.nivel[0].length + this.extracolumnas;
        this.StartX = (1100 - this.columnas * this.espacioX) / 2;

        this.balls = [];

        for (let f = 0; f < this.filas; f++) {
            this.balls[f] = [];

            for (let c = 0; c < this.columnas; c++) {
                this.balls[f][c] = null;
            }
        }

        for (let f = 0; f < this.nivel.length; f++) // lo relleno
        {
            for (let c = 0; c < this.nivel[f].length; c++) {
                let color = this.nivel[f][c];

                let ball = new Ball(this, 0, 0, 0, color, 0);

                this.placeball(ball, f, c);
            }
        }
        let primera = this.balls[0][0];
        let ultima = this.balls[0][this.columnas - 1];
        let mitad = primera.displayWidth / 2;

        let izquierda = primera.x - mitad + 20; // El mas 20 es sacado a ojo
        let derecha = ultima.x + mitad + 20; // el mas 20 mentira historica

        this.WallLeft = this.add.rectangle( izquierda - 5, 310, 10, 620, 0xaaaaaa ); // Se puede hacer esto es decir creas un rectangulo y le das fisica es la misma logica de los botones
        this.physics.add.existing(this.WallLeft, true);

        this.WallRight = this.add.rectangle( derecha + 5, 310, 10, 620, 0xaaaaaa );
        this.physics.add.existing(this.WallRight, true);


    }
    constructor() {
        super({ key: 'ManagementGame' });
    }

    CreateBall() // Metodo que crea las bolas 
    {


        let ball = new Ball(this, this.player.x + this.player.arrow.x, this.player.y + this.player.arrow.y, 1000, this.color, this.player.angleFlecha);

        this.ballsDisparadas.push(ball);  // push como los vectores amo los vectoresç
        this.physics.add.collider(ball, this.Wall, () => { this.stopball(ball); });
        ball.body.setBounce(1, 1); //Para darle rebote perfecto y asegurarme que llegue al objetivo
        this.physics.add.collider(ball, this.WallLeft); // Le añado que choque
        this.physics.add.collider(ball, this.WallRight);

        let i = 0;
        let j = 0;
        let colcoada = false;
        while (i < this.filas && !colcoada) {
            j = 0;
            while (j < this.columnas && !colcoada) {

                this.physics.add.collider(ball, this.balls[i][j], () => { this.stopball(ball); });
                j++;
            }
            i++;
        }
        this.color = Phaser.Math.Between(0, 2);
        this.info.UpdateColor(this.color);

    }
    Rellena() // Metodo de testeo para ver la cuadricula rellena
    {
        for (let f = 0; f < this.filas; f++) {
            for (let c = 0; c < this.columnas; c++) {
                let color = Phaser.Math.Between(0, 2);

                let ball = new Ball(this, 0, 0, 0, color, 0);

                this.placeball(ball, f, c);
            }
        }
    }
    stopball(ball) // Metodo que para las bolas
    {
        if (ball.Placed) {
            return;
        }
        ball.Placed = true;
        let columna = Math.round((ball.x - this.StartX) / this.espacioX);
        let fila = Math.round((ball.y - this.StartY) / this.espacioY);

        let celda = this.SearchFreeCell(fila, columna); // busco la celda libre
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
        this.Match(celda[0], celda[1]);
    }

    SearchFreeCell(fila, columna) // Metodo para buscar la celda mas cercana a la colision 
    {
        if (fila < 0 || fila >= this.filas || columna < 0 || columna >= this.columnas) {
            return null;
        }

        if (this.balls[fila][columna] === null) // Si ya la posicion creada esta bien simplemente es esa
        {
            return [fila, columna];
        }
        let StartF = Phaser.Math.Clamp(fila - 1, 0, this.filas - 1) //Evitamos salirnos de los limites
        let EndF = Phaser.Math.Clamp(fila + 1, 0, this.filas - 1);//Evitamos salirnos de los limites

        let StartC = Phaser.Math.Clamp(columna - 1, 0, this.columnas - 1) //Evitamos salirnos de los limites
        let EndC = Phaser.Math.Clamp(columna + 1, 0, this.columnas - 1);//Evitamos salirnos de los limites

        let MinDistance = Infinity; //Tenemos que cojer la posición mas cerdana a la colision
        let FreeF = -1;
        let FreeC = -1;

        let f = StartF;

        while (f <= EndF) //Esto antes era una busqueda pero lo converti en un recordio de ahi el while leugo lo cambio si me da tiempo
        {
            let c = StartC;
            while (c <= EndC) {
                if (this.balls[f][c] === null) {
                    let distancia = Phaser.Math.Distance.Between(fila, columna, f, c);
                    if (distancia < MinDistance) {
                        MinDistance = distancia;
                        FreeF = f;
                        FreeC = c;
                    }

                }
                c++;
            }
            f++;
        }
        if (FreeF !== -1) {
            return [FreeF, FreeC];
        }

        return null;
    }

    GetX(columna, ball) //Metodo para traducir cordenada x a pos pantalla
    {
        return this.StartX + columna * this.espacioX;

    }
    GetY(fila, ball) //Metodo para traducir cordenada y a pos pantalla
    {
        return this.StartY + fila * this.espacioY;
    }
    create() //Feo pero feo el codigo este
    {
        this.sound.play('minigameMusic', { loop: false });
        super.create(); // Create de pausableScene para poder pausar
        let Background = this.add.image(0, 0, 'BackgroundManagment'); // Cargo el fondo
        Background.setOrigin(0, 0);  //Pongo su origen en el 0
        Background.setDisplaySize(1100, 620);
        Background.setDepth(-1);

        this.extracolumnas = 0;
        this.extrafilas = 3;
        this.nivel //Nivel en el que estoy
        this.limit = 1800 // Tiempo expresado en segundos // esto se leria de un archivo mejor
        this.player = new Player(this, 500, 480, 'player');
        this.end = false;
        this.teclado = this.input.keyboard.createCursorKeys();


        this.info = new InfoBar(this);
        

        this.color = 0;
        this.info.UpdateColor(this.color);
        this.espacioX = 39;
        this.espacioY = 48

        this.ballsDisparadas = [];
        this.Point = 1;
        this.Goat = 2;




        this.PreviousShot = false; // Para no spwanear

        this.Wall = this.add.rectangle(300, 50, 10000, 10); // Provisional
        this.physics.add.existing(this.Wall, true);
        this.WallLeft = this.add.rectangle(0, 310, 10, 620);
        this.physics.add.existing(this.WallLeft, true);

        this.WallRight = this.add.rectangle(1100, 310, 10, 620);
        this.physics.add.existing(this.WallRight, true);
        this.StartY = this.Wall.y + this.Wall.height; //Donde empeiza la cuadricula

        this.LeerArchivo();


        this.bar = new Minigametimer(this, 20, 20, this.limit);
        this.bar.updateBar(0);




    }
    placeball(ball, fila, columnas) {
        if (fila < 0 || fila >= this.filas || columnas < 0 || columnas >= this.columnas) {

            return;
        }
        if (this.balls[fila][columnas] != null) {

            return;
        }
        let x = this.GetX(columnas, ball)  //Anotacion no se pone ball.sprite.etc porque ball ya es un sprite en si soy bola
        let y = this.GetY(fila, ball)


        ball.setPosition(x, y);
        ball.body.setVelocity(0, 0);
        ball.body.setAcceleration(0, 0);
        ball.body.moves = false;
        this.balls[fila][columnas] = ball; //No me gusta java decidido
    }
    GetNeighbors(fila, columna) {
        let vecinos = [];
        let direcciones = [[-1, 0], [1, 0], [0, -1], [0, 1]];

        for (let i = 0; i < direcciones.length; i++) {
            let f = fila + direcciones[i][0];
            let c = columna + direcciones[i][1];

            if (f >= 0 && f < this.filas && c >= 0 && c < this.columnas) {
                vecinos.push([f, c]);
            }
        }

        return vecinos;
    }



    Terminar(win) {
        if (this.end) {
            return;
        }
        this.end = true;
        this.scene.launch('minigameEndScene', {
            win: win,
            key: 'ManagementGame'
        });
    }

    GetConnectedBalls(fila, columna, color, visitadas, grupo) {
        if (!(fila >= 0 && fila < this.filas && columna >= 0 && columna < this.columnas)) {
            return;
        }
        if (this.balls[fila][columna] == null) {
            return;
        }

        if (visitadas.has(fila + "," + columna)) {
            return;
        }
        if (this.balls[fila][columna].color !== color) {
            return;
        }
        visitadas.add(fila + "," + columna);

        grupo.push({
            ball: this.balls[fila][columna],
            fila: fila,
            columna: columna
        });

        let vecinos = this.GetNeighbors(fila, columna);
        for (let i = 0; i < vecinos.length; i++) {
            this.GetConnectedBalls(vecinos[i][0], vecinos[i][1], color, visitadas, grupo)
        }

    }

    GetDiagonales(fila, columna, color) {
        let diagonales = [];
        let izquierda = [];
        let derecha = [];

        for (let i = 1; i < 3; i++) {
            let f = fila - i;
            let c = columna - i;

            if (f >= 0 && c >= 0 && this.balls[f][c] != null && this.balls[f][c].color === color)
             {
                izquierda.push({ ball: this.balls[f][c], fila: f, columna: c });
            }
        }


        for (let i = 1; i < 3; i++) {
            let f = fila - i;
            let c = columna + i;

            if (f >= 0 && c < this.columnas && this.balls[f][c] != null && this.balls[f][c].color === color) {
                derecha.push({ ball: this.balls[f][c], fila: f, columna: c });
            }
        }
        if (izquierda.length == 2) {
            for (let i = 0; i < izquierda.length; i++) 
            {
                diagonales.push(izquierda[i]);
            }
        }
        if (derecha.length == 2) {
            for (let i = 0; i < derecha.length; i++) 
            {
                diagonales.push(derecha[i]);
            }
        }

        return diagonales;
    }


    Match(fila, columna) {


        let col = this.balls[fila][columna].color;
        let visitadas = new Set(); //VIVA EL SET LOS VECTORES Y TODO LO YA CREADO
        let grupo = [];
        this.GetConnectedBalls(fila, columna, col, visitadas, grupo);

        if (grupo.length < 3) {
            grupo = [grupo[0]];
        }
        //Miro las diagonales solo de la bola recien llegada perdon es la unica solucion que se me ocurrio para resolver el bug
        let diagonales = this.GetDiagonales(fila, columna, col);
        for (let i = 0; i < diagonales.length; i++) {
            grupo.push(diagonales[i]);
        }


        if (grupo.length < 3) {
            return;
        }
        for (let i = 0; i < grupo.length; i++) {
            let f = grupo[i].fila;
            let c = grupo[i].columna;

            grupo[i].ball.destroy();
            this.balls[f][c] = null;

        }
        this.info.addScore(this.Point);

    }

    update(time, delta) {
        console.log(this.limit);
        if (this.end) {
            return;
        }

       
        this.limit -= delta / 1000;
         this.info.update();

        this.bar.updateBar(this.bar.maxTime - this.limit);
        if (this.limit <= 0) {
            this.Terminar(false);
            return;
        }

        if (this.info.Score >= this.Goat) {
            this.Terminar(true);
            return;
        }

       

        let disparoActual = this.player.key.W.isDown;
        if (disparoActual && !this.PreviousShot) {
            this.CreateBall();
        }
        this.PreviousShot = disparoActual;

        this.player.move();
        for (let i = this.ballsDisparadas.length - 1; i >= 0; i--) {
            let ball = this.ballsDisparadas[i];

            if (!ball.active || ball.y > 640) {
                if (ball.active) {
                    ball.destroy(); // solo la destruimos si sigue viva
                }
                this.ballsDisparadas.splice(i, 1);
            }
        }
    }

    LevelRandom() {
        this.filas = 3 + this.extrafilas;
        this.columnas = 8 + this.extracolumnas;

        this.balls = [];
        for (let i = 0; i < 2; i++) {
            for (let j = 0; j < this.columnas; j++) {
                let color = Phaser.Math.Between(0, 2);
                let ball = new bBall(this, 0, 0, 0, color, 0);
                this.placeball(ball, i, j);
            }
        }


    }
}
