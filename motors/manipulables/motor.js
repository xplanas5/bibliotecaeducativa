// Motor manipulables: materials de matemàtiques. config.eina tria el material.
import { munta as blocs } from "./blocs.js";
import { munta as recta } from "./recta.js";
import { munta as patrons } from "./patrons.js";
import { munta as mirall } from "./mirall.js";
import { munta as balanca } from "./balanca.js";

const EINES = { blocs, recta, patrons, mirall, balanca };

export const munta = (el, cfg, ctx) => EINES[cfg.eina](el, cfg, ctx);
