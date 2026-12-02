import { Euler, MathUtils, Quaternion, Vector3 } from "three";

const ESPERA_MS = 3_000;
const PROJECAO_MINIMA = Math.sin(MathUtils.degToRad(5));
const cameraNoAparelho = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);

export function criarOrientacaoSala({ aoCalibrar, aoGirar, aoParar, informar }) {
  const eixos = new Euler();
  const rotacao = new Quaternion();
  const frente = new Vector3();
  let emUso = false;
  let tentativa = 0;
  let espera;
  let frame;
  let referencia;
  let ultimoRumo;
  let giro;
  let inclinacao;

  function mostrar(mensagem) {
    informar({ emUso, orientando: Boolean(referencia), mensagem });
  }

  function parar(mensagem = "Controle por toque ativo.") {
    tentativa += 1;
    emUso = false;
    referencia = undefined;
    clearTimeout(espera);
    espera = undefined;
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    window.removeEventListener("deviceorientation", receber);
    document.removeEventListener("visibilitychange", aoOcultar);
    aoParar?.();
    mostrar(mensagem);
  }

  function aoOcultar() {
    if (document.hidden) parar("Movimento pausado ao sair da página. Controle por toque ativo.");
  }

  function esperarAmostra() {
    if (espera !== undefined) return;
    espera = setTimeout(() => parar("Sem resposta útil do sensor. Continue por toque."), ESPERA_MS);
  }

  function receber({ alpha, beta, gamma }) {
    if (![alpha, beta, gamma].every(Number.isFinite)) {
      esperarAmostra();
      return;
    }
    const rad = MathUtils.degToRad;
    eixos.set(rad(beta), rad(alpha), -rad(gamma), "YXZ");
    rotacao.setFromEuler(eixos).multiply(cameraNoAparelho);
    // Girar a tela no próprio plano só altera a rolagem, que não entra na direção frontal.
    frente.set(0, 0, -1).applyQuaternion(rotacao);
    const horizontal = Math.hypot(frente.x, frente.z);
    if (horizontal >= PROJECAO_MINIMA) ultimoRumo = Math.atan2(frente.x, frente.z);
    const altura = Math.atan2(frente.y, horizontal);

    if (!referencia) {
      // Perto da vertical, a projeção não fornece um rumo inicial estável.
      if (horizontal < PROJECAO_MINIMA) return;
      referencia = { rumo: ultimoRumo, altura };
      aoCalibrar();
      mostrar("Movimento ativo. Gire ou incline o celular para mudar a vista.");
    }
    clearTimeout(espera);
    espera = undefined;
    const delta = ultimoRumo - referencia.rumo;
    giro = Math.atan2(Math.sin(delta), Math.cos(delta));
    inclinacao = altura - referencia.altura;
    if (frame !== undefined) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      aoGirar(giro, inclinacao);
    });
  }

  async function iniciar() {
    const Sensor = window.DeviceOrientationEvent;
    if (!window.isSecureContext || typeof Sensor !== "function") {
      mostrar("Movimento indisponível neste navegador. Continue por toque.");
      return;
    }
    const atual = ++tentativa;
    emUso = true;
    mostrar("Verificando a permissão de movimento…");
    try {
      // A chamada acontece no clique, antes de qualquer espera assíncrona.
      if (typeof Sensor.requestPermission === "function" && await Sensor.requestPermission() !== "granted") {
        if (atual === tentativa) parar("Permissão de movimento recusada. Continue por toque.");
        return;
      }
    } catch {
      if (atual === tentativa) parar("Permissão de movimento indisponível. Continue por toque.");
      return;
    }
    if (atual !== tentativa) return;
    if (document.hidden) {
      aoOcultar();
      return;
    }
    window.addEventListener("deviceorientation", receber, { passive: true });
    document.addEventListener("visibilitychange", aoOcultar);
    mostrar("Segure o celular na vertical ou de lado para iniciar.");
    esperarAmostra();
  }

  return {
    alternar() {
      if (emUso) parar();
      else void iniciar();
    },
    parar() { if (emUso) parar(); },
  };
}
