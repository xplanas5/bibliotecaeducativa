// Motor problemes: entendre, inventar i resoldre problemes. config.eina tria el tipus.
import { munta as estrategies } from "./estrategies.js";
import { munta as inventor } from "./inventor.js";
import { munta as pressupost } from "./pressupost.js";
import { munta as recepta } from "./recepta.js";

const EINES = { estrategies, inventor, pressupost, recepta };

export const munta = (el, cfg, ctx) => EINES[cfg.eina](el, cfg, ctx);
