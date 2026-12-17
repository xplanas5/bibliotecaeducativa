// Motor entorn: simulacions i materials per al coneixement del medi. config.eina tria el material.
import { munta as ombra } from "./ombra.js";
import { munta as combina } from "./combina.js";
import { munta as xarxa } from "./xarxa.js";
import { munta as compara } from "./compara.js";
import { munta as fonts } from "./fonts.js";
import { munta as historia } from "./historia.js";

const EINES = { ombra, combina, xarxa, compara, fonts, historia };

export const munta = (el, cfg, ctx) => EINES[cfg.eina](el, cfg, ctx);
