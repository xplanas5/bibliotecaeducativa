// Motor manipulables: materials de matemàtiques. config.eina tria el material.
import { munta as blocs } from "./blocs.js";
import { munta as recta } from "./recta.js";
import { munta as patrons } from "./patrons.js";
import { munta as mirall } from "./mirall.js";
import { munta as balanca } from "./balanca.js";
import { munta as quadricula } from "./quadricula.js";
import { munta as fraccions } from "./fraccions.js";
import { munta as comptador } from "./comptador.js";
import { munta as maquina } from "./maquina.js";

const EINES = { blocs, recta, patrons, mirall, balanca, quadricula, fraccions, comptador, maquina };

export const munta = (el, cfg, ctx) => EINES[cfg.eina](el, cfg, ctx);
