// Motor paraules: tallers per a la llengua. config.eina tria el taller.
import { munta as frase } from "./frase.js";
import { munta as buits } from "./buits.js";
import { munta as revisa } from "./revisa.js";
import { munta as llegeix } from "./llegeix.js";
import { munta as pausa } from "./pausa.js";

const EINES = { frase, buits, revisa, llegeix, pausa };

export const munta = (el, cfg, ctx) => EINES[cfg.eina](el, cfg, ctx);
