// Ícones dos atores gerados: do sistema Tormenta20 quando a habilidade é oficial, senão os do próprio Foundry, por assunto.
import fs from "node:fs";
import { semAcento } from "./pericias.mjs";

const { icones } = JSON.parse(fs.readFileSync(new URL("./indice-sistema.json", import.meta.url), "utf8"));
const OFICIAIS = Object.fromEntries(Object.entries(icones).map(([k, v]) => [semAcento(k), v]));
const A = "systems/tormenta20/icons/poderes/ameacas/";

const ARMAS = [
  [/mordida|cabecada/, `${A}mordida.webp`], [/garra/, `${A}garras.webp`], [/cauda/, `${A}cauda.webp`], [/chifre|presa/, `${A}chifres.webp`], [/casco/, `${A}cascos.webp`], [/marrada/, `${A}marrada.webp`],
  [/ferrao|seringa/, `${A}ferrao.webp`], [/pinca/, `${A}pincas.webp`], [/espinho/, `${A}espinhos.webp`], [/tentaculo/, "icons/creatures/tentacles/tentacles-octopus-black-pink.webp"], [/pseudopode/, "icons/creatures/slimes/slime-movement-pseudopods-blue.webp"],
  [/lingua/, "icons/commodities/biological/tongue-violet.webp"], [/tromba/, `${A}varrer.webp`], [/corrente|chicote/, "icons/skills/melee/strike-chain-whip-blue.webp"], [/canhao/, "icons/skills/ranged/cannon-barrel-firing-yellow.webp"],
  [/balestra/, "icons/weapons/artillery/ballista-wood-green.webp"], [/serra|perfuratriz/, "icons/environment/traps/saw-steel-grey.webp"], [/espada|lamina|bisturi/, "icons/skills/melee/strike-sword-slashing-red.webp"], [/adaga/, "icons/weapons/daggers/dagger-glowing-white.webp"],
  [/cajado/, "icons/weapons/staves/staff-simple-brown.webp"], [/gadanho/, "icons/magic/death/weapon-scythe-rune-green.webp"], [/toque/, "icons/magic/unholy/hand-claw-fire-blue.webp"], [/pancada|peteleco/, `${A}pancada.webp`]
];
const PODERES = [
  [/^olhar|olhos|visao|ver atraves/, "icons/magic/perception/eye-ringed-green.webp"], [/^aura degradante|trevas|sombr|noite/, "icons/magic/perception/shadow-stealth-eyes-purple.webp"], [/presenca|apavorante|aterrador|medo|assombr|pavor/, `${A}aura-aterradora.webp`],
  [/aura/, "icons/magic/symbols/runes-star-pentagon-orange.webp"], [/magias?$|conjuracao|contramagica|mana|arcan|raio combinado/, `${A}magias.webp`], [/drenar|sangue|sanguin/, "icons/skills/wounds/blood-cells-vessel-red-orange.webp"], [/veneno|esporos|polen|toxic|ferroada|ferrao/, `${A}veneno.webp`],
  [/doenca|peste|pustula|praga/, `${A}doenca.webp`], [/acid|corrosiv/, "icons/magic/acid/pouring-gas-smoke-liquid.webp"], [/fogo|chama|flamej|incendi|ardente|fornalha|calor/, `${A}cospe-chamas.webp`], [/frio|gelid|neve|congel/, "icons/magic/water/orb-ice-web.webp"], [/sol\b|solar|luz/, `${A}sensibilidade-luz.webp`],
  [/relampago|choque|eletric/, "icons/magic/lightning/bolt-forked-large-blue.webp"], [/sopro|guincho/, `${A}sopro.webp`], [/latido|uivo|rugido|brado|mugido|lamento|rangido|sonic/, "icons/magic/sonic/explosion-shock-wave-teal.webp"], [/mordida|mastigar|mandibula|bocarra|bocas|bicada/, `${A}mordida.webp`],
  [/engolir/, `${A}engolir.webp`], [/agarr|constric|estrangul|imobiliz|prender|puxao|emaranhado|cipo/, `${A}agarrar.webp`], [/cauda|varr/, `${A}cauda.webp`], [/coice|patas|pisotear|atropel/, `${A}cascos.webp`], [/chifr|marrada|cabecada/, `${A}marrada.webp`], [/investida|salto|bote|mergulho|passo|pernas|trilhar|porta|travessia/, `${A}investida.webp`],
  [/pancada|soco|briga|soco/, `${A}pancada.webp`], [/derrub/, `${A}derrubar.webp`], [/teia/, `${A}teia.webp`], [/espinh|farpad/, `${A}espinhos.webp`], [/asas|voo|morcego|ventos/, `${A}asas.webp`], [/forma|transform|mudar|mudanca|aparencia|mimetismo|imitar/, `${A}forma.webp`],
  [/imun|resist|protegid|escudo|armadura|bloqueio|defens|placa/, "icons/magic/defensive/shield-barrier-glowing-triangle-orange.webp"], [/natureza|vegetal|planta|floresta|matas|ervas|vinhas|arbusto|graveto|palha/, `${A}voz-da-natureza.webp`], [/furia|ira|odio|frenesi|impeto|insan|ensandec/, `${A}odio-puro.webp`],
  [/mort|alma|cadaver|zumb|osso|necro|fantasma|esquelet|segar|segad|gadanho/, "icons/magic/death/skull-horned-white-purple.webp"], [/sonho|pesadelo|mente|telepat|pensament|onirica|onirico|empatia/, "icons/creatures/magical/spirit-fear-energy-pink.webp"], [/mecan|construto|granada|cano|sensor|programa|modular|embutid|liga drolem|arsenal/, "icons/magic/symbols/cog-shield-white-blue.webp"],
  [/faro|farejar|sentido|perceber|detectar|espreit/, "icons/magic/perception/orb-crystal-ball-scrying-blue.webp"], [/imobilidade|emboscar|camuflag|invisib|furtiv|paisagem|ilusoria/, "icons/magic/perception/silhouette-stealth-shadow.webp"], [/pedra|rocha|petr|terros|subterr/, "icons/magic/earth/construct-stone.webp"], [/agua|aquatic|afogament|tinta/, "icons/magic/water/water-jet-wave-blue.webp"],
  [/bando|enxame|numeros|falange|ordens|coordenar|comandar|incitar|matilha|lacaio|sequito|tripulac/, `${A}comandar.webp`], [/arm(a|as)\b|golpe|ataque|talho|cortar|retalha|punhais|gladio|dilacerar|sequencia|ripostar/, `${A}ataque-corte.webp`]
];
const CRIATURAS = [
  [/crocodilo|lagarto|camaleao|dragotauro/, "icons/creatures/reptiles/lizard-mouth-glowing-red.webp"], [/couatl|nagah|ferani|sszzaas|lamia|ankhenaten|hidra/, "icons/creatures/reptiles/serpent-horned-green.webp"], [/javali|hipopotamo|suino|texugo/, "icons/creatures/mammals/beast-horned-scaled-glowing-orange.webp"], [/alce|caprino|satiro|protetor das matas/, "icons/creatures/mammals/deer-movement-leap-green.webp"],
  [/bovino|manotauro|catoblepa|giralon/, "icons/creatures/mammals/bull-horns-eyes-glowin-orange.webp"], [/chacal|alcateia|mastim|rafeiro|lobisomem|cao /, "icons/creatures/abilities/wolf-howl-moon-purple.webp"], [/leoa|leao|tigre|elefante/, "icons/creatures/abilities/lion-roar-yellow.webp"], [/aranha/, "icons/creatures/webs/web-spider-white-green.webp"],
  [/abelha|taturana|megapeia|ankthyr|escorpiao|besouro|khelk/, "icons/creatures/abilities/stinger-poison-scorpion-brown.webp"], [/coruja|grif|roca|corvo|fenix|euriade/, "icons/creatures/birds/corvid-flying-wings-purple.webp"], [/corcel|hipogrifo|centauro|rodrocentar/, "icons/environment/creatures/horse-white.webp"], [/lula|grick|sarcodio/, "icons/creatures/tentacles/tentacles-octopus-black-pink.webp"], [/golfinho|fobossuco/, "icons/creatures/fish/fish-shark-swimming.webp"],
  [/ameba/, "icons/creatures/slimes/slime-giant-face-eyes.webp"], [/cipo|entessombra|orquidea|topiaria|palha/, "icons/magic/nature/elemental-plant-humanoid.webp"], [/tirano ocular/, "icons/creatures/eyes/humanoid-single-red-brown.webp"], [/barcaca|veleiro|profano/, "icons/magic/water/vortex-water-whirlpool.webp"], [/vampiro|drachnir/, "icons/magic/death/mouth-bite-fangs-vampire.webp"],
  [/esqueleto|legionario|decuria|centuriao|saedius/, "icons/magic/death/undead-skeleton-energy-green.webp"], [/zumbi|devolvido|empalhado|inumano|varghar|pileus/, "icons/magic/death/hand-dirt-undead-zombie.webp"], [/vulto/, "icons/magic/perception/shadow-stealth-eyes-purple.webp"], [/pesadelo|come-sonhos/, "icons/creatures/magical/spirit-fear-energy-pink.webp"], [/salamandra/, "icons/magic/fire/elemental-fire-flying.webp"],
  [/anciao das rochas|defensor rochoso|cariatide/, "icons/magic/earth/construct-stone.webp"], [/troll|ogro|havorarr/, "icons/creatures/magical/humanoid-giant-forest-blue.webp"]
];
const TIPOS = [
  [/abissal/, "icons/creatures/unholy/demon-horned-black-yellow.webp"], [/^animal/, "icons/creatures/abilities/paw-print-tan.webp"], [/^construto/, "icons/creatures/magical/construct-iron-stomping-yellow.webp"], [/^espirito/, "icons/creatures/magical/spirit-fire-orange.webp"],
  [/^humanoide/, "icons/skills/melee/maneuver-greatsword-yellow.webp"], [/^morto/, "icons/magic/death/skull-horned-white-purple.webp"], [/^monstro/, "icons/creatures/abilities/mouth-teeth-long-red.webp"]
];
const achar = (lista, texto) => lista.find(([r]) => r.test(texto))?.[1];

/** Ícone de uma arma natural ou de uma habilidade, pelo nome. */
export function icone(nome, tipo) {
  const n = semAcento(nome);
  if (tipo === "arma") return achar(ARMAS, n) ?? `${A}pancada.webp`;
  return OFICIAIS[n] ?? achar(PODERES, n) ?? "icons/magic/symbols/runes-star-magenta.webp";
}

/** Imagem provisória da criatura (e do token), pelo nome e depois pelo tipo. */
export const imagem = ficha => achar(CRIATURAS, semAcento(ficha.nome)) ?? achar(TIPOS, semAcento(ficha.tipo)) ?? "icons/svg/mystery-man.svg";
