const { app, BrowserWindow } = require("electron");

function criarJanela() {

    const janela = new BrowserWindow({
        width: 1400,
        height: 900
    });

    janela.loadFile("index.html");
}

app.whenReady().then(() => {
    criarJanela();
});