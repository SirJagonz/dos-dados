// Registro de juegos con reglas automáticas (número de hoja → módulo).
import ochomil from './ochomil.js';
import dama from './dama.js';
import bloqueo from './bloqueo.js';
import ur from './ur.js';
import farol from './farol.js';
import templo from './templo.js';
export const AUTO = { 13: farol, 19: templo, 26: ur, 28: ochomil, 29: bloqueo, 32: dama };
