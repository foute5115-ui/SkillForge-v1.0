const viewport = document.querySelector("#viewport");
const area = document.querySelector("#area");
const mundo = document.querySelector("#mundo");
const botao = document.querySelector("#novaHabilidade");

const grid = document.querySelector("#grid");
const toggleGrid = document.querySelector("#toggleGrid");
const TAMANHO_GRID = 40;

const zoomTexto = document.querySelector("#zoomTexto");

let cameraX = 0;
let cameraY = 0;

viewport.addEventListener("mouseup",()=>{

    arrastandoMapa=false;

});

let zoom = 1;

const TAMANHO_MUNDO = 5200;

let conexoes = [];
const linhas = document.querySelector("#linhas");

let conectando = false;

let primeiroNo = null;

const painel = document.querySelector("#painel");

const nome = document.querySelector("#nome");
const descricao = document.querySelector("#descricao");
const tipo = document.querySelector("#tipo");

const salvar = document.querySelector("#salvar");
const fecharPainel = document.querySelector("#fecharPainel");
const excluir = document.querySelector("#excluir");

let gridAtiva = true;


toggleGrid.addEventListener("click",()=>{

    gridAtiva = !gridAtiva;

    grid.style.display =
    gridAtiva ? "block" : "none";


    toggleGrid.textContent =
    gridAtiva ? "Grid: ON" : "Grid: OFF";

});

let contador = 0;

let selecionada = null;



botao.addEventListener("click",()=>{


    contador++;


    const habilidade = document.createElement("div");


    habilidade.className="habilidade";


    habilidade.dataset.nome =
    "Habilidade "+contador;


    habilidade.innerHTML =
    "⚔ Habilidade "+contador;



    habilidade.style.left =
    (
        (-cameraX + window.innerWidth/2) / zoom
        - 80
    ) + "px";


    habilidade.style.top =
    (
        (-cameraY + (window.innerHeight-60)/2) / zoom
        - 40
    ) + "px";



    area.appendChild(habilidade);



    mover(habilidade);

habilidade.addEventListener("contextmenu",(evento)=>{

    evento.preventDefault();


    if(!primeiroNo){

        primeiroNo = habilidade;

        habilidade.style.border =
        "2px solid yellow";

    }

    else{


        let conexaoExiste = conexoes.find(c =>

            (c.origem === primeiroNo &&
             c.destino === habilidade)

            ||

            (c.origem === habilidade &&
             c.destino === primeiroNo)

        );


        if(conexaoExiste){

            conexaoExiste.linha.remove();


            conexoes =
            conexoes.filter(c =>
                c !== conexaoExiste
            );


        }

        else{

            criarLinha(
                primeiroNo,
                habilidade
            );

        }



        primeiroNo.style.border =
        "2px solid #888";


        primeiroNo=null;


    }


});

   habilidade.addEventListener("dblclick",()=>{

    selecionada = habilidade;


    painel.style.display="block";


    nome.value =
    habilidade.dataset.nome;


    descricao.value =
    habilidade.dataset.descricao || "";


    tipo.value =
    habilidade.dataset.tipo || "Ataque";

});



});





salvar.addEventListener("click",()=>{


    if(!selecionada)
        return;



    selecionada.dataset.nome =
    nome.value;



    selecionada.dataset.descricao =
    descricao.value;



    selecionada.dataset.tipo =
    tipo.value;



    selecionada.innerHTML =
    "⚔ "+nome.value;

    painel.style.display="none";

});





function mover(elemento){

let movendo=false;

let offsetX;
let offsetY;


elemento.addEventListener("mousedown",(evento)=>{

    if(evento.button !== 0)
        return;


    evento.stopPropagation();


    movendo=true;
    arrastandoCaixa = true;

    iniciarAutoScroll();

    offsetX =
    evento.clientX / zoom 
    - cameraX / zoom
    - elemento.offsetLeft;


    offsetY =
    evento.clientY / zoom
    - cameraY / zoom
    - elemento.offsetTop;


});



document.addEventListener("mousemove",(evento)=>{


    if(movendo){


        let x =
        evento.clientX / zoom
        - cameraX / zoom
        - offsetX;


        let y =
        evento.clientY / zoom
        - cameraY / zoom
        - offsetY;


        if(gridAtiva){

        const gridReal = TAMANHO_GRID;

        x = Math.round(x / gridReal) * gridReal;

        y = Math.round(y / gridReal) * gridReal;

    }


        const LIMITE = TAMANHO_MUNDO;


        x = Math.max(
            0,
            Math.min(
                x,
                LIMITE - elemento.offsetWidth
            )
        );


        y = Math.max(
            0,
            Math.min(
                y,
                LIMITE - elemento.offsetHeight
            )
        );


        elemento.style.left = x + "px";

        elemento.style.top = y + "px";


        atualizarLinhas();

        verificarBorda(evento);

    }


});

document.addEventListener("mouseup",()=>{

    movendo=false;

    arrastandoCaixa=false;

    velocidadeCameraX=0;
    velocidadeCameraY=0;


    cancelAnimationFrame(loopCamera);

});


}
fecharPainel.addEventListener("click",()=>{

    painel.style.display="none";

});
excluir.addEventListener("click",()=>{

    if(!selecionada)
        return;


    // Remove todas as linhas ligadas a essa habilidade
    conexoes = conexoes.filter(conexao => {


        if(
            conexao.origem === selecionada ||
            conexao.destino === selecionada
        ){

            conexao.linha.remove();

            return false;

        }


        return true;


    });



    // Remove a habilidade
    selecionada.remove();

    if(primeiroNo === selecionada){
        primeiroNo = null;
    }

    selecionada=null;

    primeiroNo = null;

    painel.style.display="none";


});
function criarLinha(origem, destino){

    const linha = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "line"
    );


    linha.setAttribute("stroke","white");
    linha.setAttribute("stroke-width","3");


    linhas.appendChild(linha);

    linha.addEventListener("contextmenu",(evento)=>{

    evento.preventDefault();

    linha.remove();

    conexoes = conexoes.filter(
        c => c.linha !== linha
    );

});


    conexoes.push({

        origem: origem,

        destino: destino,

        linha: linha

    });


    atualizarLinhas();

}
function atualizarLinhas(){

    conexoes.forEach(conexao=>{

        const origem = conexao.origem;
        const destino = conexao.destino;


        conexao.linha.setAttribute(
            "x1",
            origem.offsetLeft + origem.offsetWidth/2
        );

        conexao.linha.setAttribute(
            "y1",
            origem.offsetTop + origem.offsetHeight/2
        );


        conexao.linha.setAttribute(
            "x2",
            destino.offsetLeft + destino.offsetWidth/2
        );


        conexao.linha.setAttribute(
            "y2",
            destino.offsetTop + destino.offsetHeight/2
        );

    });

}

let arrastandoCaixa = false;

let velocidadeCameraX = 0;
let velocidadeCameraY = 0;

let loopCamera;

let inicioX;
let inicioY;

viewport.addEventListener("mousedown",(evento)=>{


    if(evento.button === 1){

        arrastandoMapa=true;

        inicioX=evento.clientX;

        inicioY=evento.clientY;

    }


});


viewport.addEventListener("mousemove",(evento)=>{


    if(arrastandoMapa){


        cameraX += evento.clientX - inicioX;

        cameraY += evento.clientY - inicioY;

        atualizarCamera();


        atualizarLinhas();


        inicioX=evento.clientX;

        inicioY=evento.clientY;


    }


});


viewport.addEventListener("mouseup",()=>{

    arrastandoMapa=false;

});
viewport.addEventListener("wheel",(evento)=>{

    evento.preventDefault();


    const zoomAnterior = zoom;


    let velocidadeZoom;


    if(evento.ctrlKey){

        velocidadeZoom = 0.1; // 10 em 10

    }
    else{

        velocidadeZoom = 0.01; // normal de 1 em 1

    }



    if(evento.deltaY < 0){

    zoom += velocidadeZoom;

    }
    else{

    zoom -= velocidadeZoom;

    }


    if(zoom < 0.6)
        zoom = 0.6;


    if(zoom > 3)
        zoom = 3;



    const centroX = window.innerWidth / 2;
    const centroY = (window.innerHeight - 60) / 2;



    cameraX =
    centroX - 
    ((centroX - cameraX) * (zoom / zoomAnterior));


    cameraY =
    centroY - 
    ((centroY - cameraY) * (zoom / zoomAnterior));



    atualizarCamera();


    zoomTexto.innerHTML =
    "Zoom: " + Math.round(zoom * 100) + "%";


});

function atualizarCamera(){

    limitarCamera();

    mundo.style.transform =
    `translate(${cameraX}px, ${cameraY}px) scale(${zoom})`;


}


function limitarCamera(){

    const larguraMundo = TAMANHO_MUNDO * zoom;
    const alturaMundo = TAMANHO_MUNDO * zoom;

    const larguraTela = window.innerWidth;
    const alturaTela = window.innerHeight - 60;


    if(larguraMundo > larguraTela){

        cameraX = Math.min(0,cameraX);

        cameraX = Math.max(
            larguraTela - larguraMundo,
            cameraX
        );

    }
    else{

        cameraX = (larguraTela - larguraMundo) / 2;

    }



    if(alturaMundo > alturaTela){

        cameraY = Math.min(0,cameraY);

        cameraY = Math.max(
            alturaTela - alturaMundo,
            cameraY
        );

    }
    else{

        cameraY = (alturaTela - alturaMundo) / 2;

    }

}

window.addEventListener("load",()=>{

    cameraX = (window.innerWidth - TAMANHO_MUNDO) / 2;
    cameraY = ((window.innerHeight - 60) - TAMANHO_MUNDO) / 2;

    atualizarCamera();

});

function verificarBorda(evento){

    const margem = 100;

    velocidadeCameraX = 0;
    velocidadeCameraY = 0;


    if(evento.clientX < margem){

        velocidadeCameraX = 
        -((margem - evento.clientX) / 10);

    }


    if(evento.clientX > window.innerWidth - margem){

        velocidadeCameraX =
        ((evento.clientX - (window.innerWidth - margem)) / 10);

    }



    if(evento.clientY < margem + 60){

        velocidadeCameraY =
        -((margem - evento.clientY) / 10);

    }



    if(evento.clientY > window.innerHeight - margem){

        velocidadeCameraY =
        ((evento.clientY - (window.innerHeight - margem)) / 10);

    }

}


function iniciarAutoScroll(){

    function moverCamera(){

        if(arrastandoCaixa){

            cameraX -= velocidadeCameraX;
            cameraY -= velocidadeCameraY;


            atualizarCamera();
            atualizarLinhas();


            loopCamera =
            requestAnimationFrame(moverCamera);

        }

    }


    loopCamera =
    requestAnimationFrame(moverCamera);

}